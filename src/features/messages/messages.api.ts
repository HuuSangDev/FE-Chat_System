import { axiosClient } from '../../services/http/axiosClient';
import type { ApiResponse, CursorPaginatedResponse, CursorPaginationParams } from '../../types/api.types';
import type {
  BackendMessageType,
  DeleteMessageResponse,
  ForwardMessageResponse,
  Message,
  MessageListResponse,
  MessageResponse,
  MessageTranslation,
  SendMessagePayload,
  SendMessageRequest,
  UpdateMessageRequest,
} from '../../types/message.types';
import { mapMessageResponseToMessage } from '../../types/message.types';

export const messagesApi = {
  /**
   * Lấy lịch sử tin nhắn của cuộc trò chuyện với Keyset Cursor Pagination
   * Hỗ trợ đồng thời cả backend Spring Boot (result) và mock handlers (data).
   */
  getMessages: async (
    conversationId: string,
    params?: CursorPaginationParams,
  ): Promise<CursorPaginatedResponse<Message>> => {
    if (!conversationId || conversationId === 'new') {
      return { items: [], nextCursor: null, hasMore: false };
    }

    const res = await axiosClient.get<ApiResponse<MessageListResponse | CursorPaginatedResponse<Message>>>(
      `/conversations/${conversationId}/messages`,
      { params },
    );

    const raw = (res.data.result || res.data.data) as unknown as Record<string, unknown>;

    if (raw && Array.isArray(raw.items)) {
      const mapped = raw.items.map((item: unknown) => {
        const m = item as Record<string, unknown>;
        if ('seq' in m && typeof m.seq === 'number') {
          return mapMessageResponseToMessage(m as unknown as MessageResponse);
        }
        return m as unknown as Message;
      });

      // Backend trả về OrderBySeqDesc (mới nhất trước), đảo về thứ tự thời gian tăng dần trong trang
      const firstSeq = mapped[0]?.seq;
      const lastSeq = mapped[mapped.length - 1]?.seq;
      const items =
        mapped.length >= 2 &&
        typeof firstSeq === 'number' &&
        typeof lastSeq === 'number' &&
        firstSeq > lastSeq
          ? [...mapped].reverse()
          : mapped;

      const hasMore = Boolean(raw.hasNext ?? raw.hasMore ?? false);
      const nextCursor = (raw.nextCursor as string | null) || null;

      return {
        items,
        nextCursor,
        hasMore,
      };
    }

    return {
      items: [],
      nextCursor: null,
      hasMore: false,
    };
  },

  /**
   * Lấy chi tiết một tin nhắn theo ID (GET /api/v1/messages/{messageId})
   */
  getMessageById: async (messageId: string): Promise<Message> => {
    const res = await axiosClient.get<ApiResponse<MessageResponse | Message>>(`/messages/${messageId}`);
    const data = res.data.result || res.data.data;
    if (data && 'seq' in data) {
      return mapMessageResponseToMessage(data as MessageResponse);
    }
    return data as Message;
  },

  /**
   * Gửi tin nhắn mới vào cuộc trò chuyện
   * Backend API: POST /api/v1/conversations/{conversationId}/messages
   */
  sendMessage: async (payload: SendMessagePayload): Promise<Message> => {
    if (!payload.conversationId || payload.conversationId === 'new') {
      throw new Error('Mã cuộc trò chuyện không hợp lệ');
    }

    const body: SendMessageRequest = {
      clientMsgId: payload.clientMsgId,
      type: (payload.type?.toUpperCase() as BackendMessageType) || 'TEXT',
      content: payload.content,
      replyTo: payload.replyToMessageId || payload.parentMessageId,
    };

    const res = await axiosClient.post<ApiResponse<MessageResponse | Message>>(
      `/conversations/${payload.conversationId}/messages`,
      body,
    );

    const data = res.data.result || res.data.data;
    if (data && 'seq' in data) {
      return mapMessageResponseToMessage(data as MessageResponse);
    }
    return data as Message;
  },

  /**
   * Chỉnh sửa nội dung tin nhắn (Chỉ sender, type TEXT, trong thời hạn cho phép)
   * Backend API: PATCH /api/v1/messages/{messageId}
   */
  editMessage: async (
    conversationId: string,
    messageId: string,
    content: string,
  ): Promise<Message> => {
    const body: UpdateMessageRequest = { content };

    let res;
    try {
      res = await axiosClient.patch<ApiResponse<MessageResponse>>(`/messages/${messageId}`, body);
    } catch (err: unknown) {
      const errorObj = err as { response?: { status?: number }; status?: number };
      const status = errorObj.response?.status || errorObj.status;
      // Fallback cho MSW mock nếu interceptor lắng nghe PUT theo kiểu cũ
      if (status === 404) {
        res = await axiosClient.put<ApiResponse<Message>>(
          `/conversations/${conversationId}/messages/${messageId}`,
          body,
        );
      } else {
        throw err;
      }
    }

    const data = res.data.result || res.data.data;
    if (data && 'seq' in data) {
      return mapMessageResponseToMessage(data as MessageResponse);
    }
    return data as Message;
  },

  /**
   * Xóa tin nhắn (scope = 'me' -> xóa phía tôi, scope = 'all' -> thu hồi cho mọi người)
   * Backend API: DELETE /api/v1/messages/{messageId}?scope={scope}
   */
  deleteMessage: async (
    conversationId: string,
    messageId: string,
    scope: 'me' | 'all' = 'me',
  ): Promise<DeleteMessageResponse | void> => {
    try {
      const res = await axiosClient.delete<ApiResponse<DeleteMessageResponse>>(`/messages/${messageId}`, {
        params: { scope },
      });
      return res.data.result || (res.data.data as unknown as DeleteMessageResponse);
    } catch (err: unknown) {
      const errorObj = err as { response?: { status?: number }; status?: number };
      const status = errorObj.response?.status || errorObj.status;
      if (status === 404) {
        // Fallback cho MSW mock
        await axiosClient.delete(`/conversations/${conversationId}/messages/${messageId}`);
        return;
      }
      throw err;
    }
  },

  /**
   * Thả cảm xúc emoji cho tin nhắn
   * Backend API: POST /api/v1/conversations/{conversationId}/messages/{messageId}/reactions
   */
  toggleReaction: async (
    conversationId: string,
    messageId: string,
    emoji: string,
  ): Promise<Message> => {
    if (!conversationId || conversationId === 'new' || !messageId || messageId.startsWith('temp-')) {
      throw new Error('Không thể thả cảm xúc cho tin nhắn tạm thời');
    }

    const res = await axiosClient.post<ApiResponse<MessageResponse | Message>>(
      `/conversations/${conversationId}/messages/${messageId}/reactions`,
      { emoji },
    );
    const data = res.data.result || res.data.data;
    if (data && 'seq' in data) {
      return mapMessageResponseToMessage(data as MessageResponse);
    }
    return data as Message;
  },

  /**
   * Dịch tin nhắn
   */
  translateMessage: async (
    conversationId: string,
    messageId: string,
    targetLang: string,
  ): Promise<MessageTranslation> => {
    const res = await axiosClient.post<ApiResponse<MessageTranslation>>(
      `/conversations/${conversationId}/messages/${messageId}/translate`,
      { targetLang },
    );
    return res.data.result || res.data.data;
  },

  /**
   * Lấy danh sách phản hồi (replies) của một tin nhắn theo cursor seq
   * Backend API: GET /api/v1/messages/{messageId}/replies
   */
  getThreadMessages: async (
    messageId: string,
    params?: CursorPaginationParams,
  ): Promise<CursorPaginatedResponse<Message>> => {
    if (!messageId) {
      return { items: [], nextCursor: null, hasMore: false };
    }
    const res = await axiosClient.get<ApiResponse<MessageListResponse>>(
      `/messages/${messageId}/replies`,
      { params },
    );
    const raw = (res.data.result || res.data.data) as unknown as MessageListResponse;
    const mapped = (raw?.items ?? []).map((item) =>
      'seq' in item ? mapMessageResponseToMessage(item) : (item as unknown as Message),
    );
    return {
      items: mapped,
      nextCursor: raw?.nextCursor ?? null,
      hasMore: Boolean(raw?.hasNext ?? false),
    };
  },

  /**
   * Chuyển tiếp tin nhắn tới nhiều hội thoại (tối đa 5)
   * Backend API: POST /api/v1/messages/{messageId}/forward
   */
  forwardMessage: async (
    messageId: string,
    conversationIds: string[],
  ): Promise<ForwardMessageResponse> => {
    const res = await axiosClient.post<ApiResponse<ForwardMessageResponse>>(
      `/messages/${messageId}/forward`,
      { conversationIds },
    );
    return res.data.result || (res.data.data as unknown as ForwardMessageResponse);
  },
};

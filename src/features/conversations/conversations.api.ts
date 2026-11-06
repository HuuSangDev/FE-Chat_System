import { axiosClient } from '../../services/http/axiosClient';
import type { ApiResponse } from '../../types/api.types';
import type {
  Conversation,
  ConversationDetailResponse,
  ConversationListResponse,
  ConversationResponse,
  CreateConversationRequest,
  CreateGroupPayload,
  DeleteConversationResponse,
  UpdateGroupConversationRequest,
} from '../../types/conversation.types';
import {
  mapConversationDetailToConversation,
  mapConversationSummaryToConversation,
} from '../../types/conversation.types';

export interface GetConversationsParams {
  cursor?: string;
  limit?: number;
  archived?: boolean;
}

export const conversationsApi = {
  /**
   * Lấy danh sách cuộc trò chuyện của user hiện tại với Keyset Pagination.
   * Hỗ trợ đồng thời cả backend Spring Boot (result) và mock handlers (data).
   */
  getConversations: async (params?: GetConversationsParams | string): Promise<Conversation[]> => {
    const queryParams = typeof params === 'string' ? { cursor: params } : params;
    const res = await axiosClient.get<ApiResponse<ConversationListResponse | Conversation[]>>('/conversations', {
      params: queryParams,
    });

    const responsePayload = res.data.result || res.data.data;

    // Backend Response: { items: [...], nextCursor, hasNext }
    if (responsePayload && typeof responsePayload === 'object' && 'items' in responsePayload) {
      const listRes = responsePayload as ConversationListResponse;
      return listRes.items.map(mapConversationSummaryToConversation);
    }

    // Direct Conversation array (MSW mock or fallback)
    if (Array.isArray(responsePayload)) {
      return responsePayload as Conversation[];
    }

    return [];
  },

  /**
   * Lấy chi tiết thông tin cuộc trò chuyện theo ID
   */
  getConversationById: async (id: string): Promise<Conversation> => {
    const res = await axiosClient.get<ApiResponse<ConversationDetailResponse | Conversation>>(`/conversations/${id}`);
    const responsePayload = res.data.result || res.data.data;

    if (responsePayload && 'memberCount' in responsePayload) {
      return mapConversationDetailToConversation(responsePayload as ConversationDetailResponse);
    }

    return responsePayload as Conversation;
  },

  /**
   * Tạo cuộc trò chuyện mới (DIRECT hoặc GROUP)
   */
  createConversation: async (request: CreateConversationRequest): Promise<ConversationResponse> => {
    const res = await axiosClient.post<ApiResponse<ConversationResponse>>('/conversations', request);
    return res.data.result || (res.data.data as unknown as ConversationResponse);
  },

  /**
   * Helper tạo nhóm chat từ modal frontend
   */
  createGroup: async (payload: CreateGroupPayload): Promise<Conversation> => {
    // Nếu MSW mock đang chặn /conversations/groups
    const isMock = typeof window !== 'undefined' && Boolean((window as unknown as { __MSW_ENABLED__?: boolean }).__MSW_ENABLED__);
    if (isMock) {
      const mockRes = await axiosClient.post<ApiResponse<Conversation>>('/conversations/groups', payload);
      return mockRes.data.result || mockRes.data.data;
    }

    const req: CreateConversationRequest = {
      name: payload.title,
      memberIds: payload.memberIds,
      avatar: payload.avatarUrl,
      type: 'GROUP',
    };

    const res = await axiosClient.post<ApiResponse<ConversationResponse>>('/conversations', req);
    const created = res.data.result || (res.data.data as unknown as ConversationResponse);

    return {
      id: created.id,
      type: 'group',
      title: created.name || payload.title,
      avatarUrl: created.avatar || payload.avatarUrl,
      participants: (created.participants || []).map((p) => ({
        userId: p.userId,
        name: `User ${p.userId}`,
        role: p.role?.toLowerCase() as 'owner' | 'admin' | 'member',
        status: 'offline',
      })),
      unreadCount: 0,
      unreadMentionsCount: 0,
      updatedAt: created.updatedAt || new Date().toISOString(),
      createdAt: created.createdAt || new Date().toISOString(),
    };
  },

  /**
   * Cập nhật thông tin nhóm (Chỉ OWNER hoặc ADMIN)
   */
  updateGroup: async (
    conversationId: string,
    request: UpdateGroupConversationRequest,
  ): Promise<ConversationDetailResponse> => {
    const res = await axiosClient.patch<ApiResponse<ConversationDetailResponse>>(
      `/conversations/${conversationId}`,
      request,
    );
    return res.data.result || (res.data.data as unknown as ConversationDetailResponse);
  },

  /**
   * Xóa hoặc ẩn cuộc trò chuyện
   */
  deleteOrHideConversation: async (conversationId: string): Promise<DeleteConversationResponse> => {
    const res = await axiosClient.delete<ApiResponse<DeleteConversationResponse>>(
      `/conversations/${conversationId}`,
    );
    return res.data.result || (res.data.data as unknown as DeleteConversationResponse);
  },

  /**
   * Đánh dấu đã đọc cuộc trò chuyện
   * (Backend tự động cập nhật read sequence khi fetch tin nhắn)
   */
  markAsRead: async (conversationId: string): Promise<void> => {
    if (!conversationId || conversationId === 'new') return;
    // Không gửi request thừa nếu backend không khai báo endpoint này
  },
};

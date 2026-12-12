import { axiosClient } from '../../services/http/axiosClient';
import type { ApiResponse } from '../../types/api.types';
import type {
  AddMembersResponse,
  ArchiveConversationRequest,
  Conversation,
  ConversationDetailResponse,
  ConversationListResponse,
  ConversationMemberListResponse,
  ConversationResponse,
  ConversationSettingsResponse,
  CreateConversationRequest,
  CreateGroupPayload,
  DeleteConversationResponse,
  LeaveGroupRequest,
  LeaveGroupResponse,
  MarkReadRequest,
  MarkReadResponse,
  MuteConversationRequest,
  PinConversationRequest,
  RemoveMemberResponse,
  UpdateGroupConversationRequest,
  UpdateMemberRoleRequest,
  UpdateMemberRoleResponse,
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

export interface GetConversationMembersParams {
  cursor?: string | null;
  limit?: number;
  q?: string;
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
   * Lấy danh sách thành viên trong cuộc trò chuyện (cursor pagination + sort OWNER -> ADMIN -> MEMBER)
   */
  getMembers: async (
    conversationId: string,
    params?: GetConversationMembersParams,
  ): Promise<ConversationMemberListResponse> => {
    const res = await axiosClient.get<ApiResponse<ConversationMemberListResponse>>(
      `/conversations/${conversationId}/members`,
      {
        params: {
          cursor: params?.cursor || undefined,
          limit: params?.limit ?? 20,
          q: params?.q?.trim() ? params.q.trim() : undefined,
        },
      },
    );
    return (
      res.data.result ||
      (res.data.data as unknown as ConversationMemberListResponse) || {
        items: [],
        nextCursor: null,
        hasNext: false,
        totalCount: 0,
      }
    );
  },

  /**
   * Thêm 1 hoặc nhiều thành viên vào nhóm (POST /api/v1/conversations/{id}/members)
   */
  addMembers: async (conversationId: string, userIds: string[]): Promise<AddMembersResponse> => {
    const res = await axiosClient.post<ApiResponse<AddMembersResponse>>(
      `/conversations/${conversationId}/members`,
      { userIds },
    );
    return res.data.result || (res.data.data as unknown as AddMembersResponse);
  },

  /**
   * Xóa thành viên khỏi nhóm (DELETE /api/v1/conversations/{id}/members/{userId})
   */
  removeMember: async (conversationId: string, userId: string): Promise<RemoveMemberResponse> => {
    const res = await axiosClient.delete<ApiResponse<RemoveMemberResponse>>(
      `/conversations/${conversationId}/members/${userId}`,
    );
    return res.data.result || (res.data.data as unknown as RemoveMemberResponse);
  },

  /**
   * Thay đổi quyền thành viên / chuyển quyền chủ nhóm
   */
  updateMemberRole: async (
    conversationId: string,
    userId: string,
    request: UpdateMemberRoleRequest,
  ): Promise<UpdateMemberRoleResponse> => {
    const res = await axiosClient.patch<ApiResponse<UpdateMemberRoleResponse>>(
      `/conversations/${conversationId}/members/${userId}/role`,
      request,
    );
    return res.data.result || (res.data.data as unknown as UpdateMemberRoleResponse);
  },

  /**
   * Rời nhóm (POST /api/v1/conversations/{id}/leave)
   */
  leaveGroup: async (
    conversationId: string,
    request?: LeaveGroupRequest,
  ): Promise<LeaveGroupResponse> => {
    const res = await axiosClient.post<ApiResponse<LeaveGroupResponse>>(
      `/conversations/${conversationId}/leave`,
      request ?? {},
    );
    return res.data.result || (res.data.data as unknown as LeaveGroupResponse);
  },

  /**
   * Đánh dấu đã đọc cuộc trò chuyện (PATCH /api/v1/conversations/{id}/read)
   */
  markAsRead: async (
    conversationId: string,
    request?: MarkReadRequest,
  ): Promise<MarkReadResponse | void> => {
    if (!conversationId || conversationId === 'new') return;
    const res = await axiosClient.patch<ApiResponse<MarkReadResponse>>(
      `/conversations/${conversationId}/read`,
      request ?? {},
    );
    return res.data.result || (res.data.data as unknown as MarkReadResponse);
  },

  /**
   * Bật/tắt thông báo hội thoại (PATCH /api/v1/conversations/{id}/mute)
   */
  muteConversation: async (
    conversationId: string,
    request: MuteConversationRequest,
  ): Promise<ConversationSettingsResponse> => {
    const res = await axiosClient.patch<ApiResponse<ConversationSettingsResponse>>(
      `/conversations/${conversationId}/mute`,
      request,
    );
    return res.data.result || (res.data.data as unknown as ConversationSettingsResponse);
  },

  /**
   * Ghim / bỏ ghim hội thoại (PATCH /api/v1/conversations/{id}/pin)
   */
  pinConversation: async (
    conversationId: string,
    request: PinConversationRequest,
  ): Promise<ConversationSettingsResponse> => {
    const res = await axiosClient.patch<ApiResponse<ConversationSettingsResponse>>(
      `/conversations/${conversationId}/pin`,
      request,
    );
    return res.data.result || (res.data.data as unknown as ConversationSettingsResponse);
  },

  /**
   * Lưu trữ / bỏ lưu trữ hội thoại (PATCH /api/v1/conversations/{id}/archive)
   */
  archiveConversation: async (
    conversationId: string,
    request: ArchiveConversationRequest,
  ): Promise<ConversationSettingsResponse> => {
    const res = await axiosClient.patch<ApiResponse<ConversationSettingsResponse>>(
      `/conversations/${conversationId}/archive`,
      request,
    );
    return res.data.result || (res.data.data as unknown as ConversationSettingsResponse);
  },
};

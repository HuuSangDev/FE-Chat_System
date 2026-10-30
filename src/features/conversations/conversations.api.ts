import { axiosClient } from '../../services/http/axiosClient';
import type { ApiResponse } from '../../types/api.types';
import type { Conversation, CreateGroupPayload } from '../../types/conversation.types';

export const conversationsApi = {
  getConversations: async (filter?: string): Promise<Conversation[]> => {
    const res = await axiosClient.get<ApiResponse<Conversation[]>>('/conversations', {
      params: { filter },
    });
    return res.data.data;
  },

  getConversationById: async (id: string): Promise<Conversation> => {
    const res = await axiosClient.get<ApiResponse<Conversation>>(`/conversations/${id}`);
    return res.data.data;
  },

  createGroup: async (payload: CreateGroupPayload): Promise<Conversation> => {
    const res = await axiosClient.post<ApiResponse<Conversation>>('/conversations/groups', payload);
    return res.data.data;
  },

  markAsRead: async (conversationId: string): Promise<void> => {
    await axiosClient.post(`/conversations/${conversationId}/read`);
  },
};

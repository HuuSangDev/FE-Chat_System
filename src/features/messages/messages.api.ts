import { axiosClient } from '../../services/http/axiosClient';
import type { ApiResponse, CursorPaginatedResponse, CursorPaginationParams } from '../../types/api.types';
import type { Message, SendMessagePayload, MessageTranslation } from '../../types/message.types';

export const messagesApi = {
  getMessages: async (
    conversationId: string,
    params?: CursorPaginationParams,
  ): Promise<CursorPaginatedResponse<Message>> => {
    const res = await axiosClient.get<ApiResponse<CursorPaginatedResponse<Message>>>(
      `/conversations/${conversationId}/messages`,
      { params },
    );
    return res.data.data;
  },

  sendMessage: async (payload: SendMessagePayload): Promise<Message> => {
    const res = await axiosClient.post<ApiResponse<Message>>(
      `/conversations/${payload.conversationId}/messages`,
      payload,
    );
    return res.data.data;
  },

  editMessage: async (
    conversationId: string,
    messageId: string,
    content: string,
  ): Promise<Message> => {
    const res = await axiosClient.put<ApiResponse<Message>>(
      `/conversations/${conversationId}/messages/${messageId}`,
      { content },
    );
    return res.data.data;
  },

  deleteMessage: async (conversationId: string, messageId: string): Promise<void> => {
    await axiosClient.delete(`/conversations/${conversationId}/messages/${messageId}`);
  },

  toggleReaction: async (
    conversationId: string,
    messageId: string,
    emoji: string,
  ): Promise<Message> => {
    const res = await axiosClient.post<ApiResponse<Message>>(
      `/conversations/${conversationId}/messages/${messageId}/reactions`,
      { emoji },
    );
    return res.data.data;
  },

  translateMessage: async (
    conversationId: string,
    messageId: string,
    targetLang: string,
  ): Promise<MessageTranslation> => {
    const res = await axiosClient.post<ApiResponse<MessageTranslation>>(
      `/conversations/${conversationId}/messages/${messageId}/translate`,
      { targetLang },
    );
    return res.data.data;
  },

  getThreadMessages: async (messageId: string): Promise<Message[]> => {
    const res = await axiosClient.get<ApiResponse<Message[]>>(`/messages/${messageId}/thread`);
    return res.data.data;
  },
};

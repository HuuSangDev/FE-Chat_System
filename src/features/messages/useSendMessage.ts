import { useMutation, useQueryClient, type InfiniteData } from '@tanstack/react-query';
import { messagesApi } from './messages.api';
import { queryKeys } from '../../lib/queryKeys';
import { useAuthStore } from '../../stores/authStore';
import { socketClient } from '../../services/socket/SocketClient';
import type { CursorPaginatedResponse } from '../../types/api.types';
import type { Message, SendMessagePayload } from '../../types/message.types';

export function useSendMessage(conversationId: string) {
  const queryClient = useQueryClient();
  const user = useAuthStore((s) => s.user);

  return useMutation({
    mutationFn: async (payload: Omit<SendMessagePayload, 'conversationId'>) => {
      const fullPayload: SendMessagePayload = {
        ...payload,
        conversationId,
      };

      // If socket is connected, we can send through socket for instant delivery
      if (socketClient.getStatus() === 'connected') {
        socketClient.send('/app/chat.send', fullPayload);
      }

      // Concurrently ensure persistence through REST API
      return messagesApi.sendMessage(fullPayload);
    },

    onMutate: async (newMsgPayload) => {
      await queryClient.cancelQueries({
        queryKey: queryKeys.messages.infinite(conversationId),
      });

      const previousData = queryClient.getQueryData<InfiniteData<CursorPaginatedResponse<Message>>>(
        queryKeys.messages.infinite(conversationId),
      );

      // Build optimistic message
      const optimisticMessage: Message = {
        id: `temp-${newMsgPayload.clientMsgId}`,
        clientMsgId: newMsgPayload.clientMsgId,
        conversationId,
        senderId: user?.id ?? 'me',
        senderName: user?.name ?? 'Me',
        senderAvatar: user?.avatarUrl,
        type: newMsgPayload.type ?? 'text',
        content: newMsgPayload.content,
        status: 'sending',
        createdAt: new Date().toISOString(),
        attachments: newMsgPayload.attachments?.map((a, idx) => ({
          ...a,
          id: `temp-att-${idx}`,
        })),
      };

      // Optimistically append to cache
      queryClient.setQueryData<InfiniteData<CursorPaginatedResponse<Message>>>(
        queryKeys.messages.infinite(conversationId),
        (oldData) => {
          if (!oldData || oldData.pages.length === 0) {
            return {
              pageParams: [null],
              pages: [
                {
                  items: [optimisticMessage],
                  nextCursor: null,
                  hasMore: false,
                },
              ],
            };
          }

          const firstPage = oldData.pages[0]!;
          return {
            ...oldData,
            pages: [
              {
                ...firstPage,
                items: [...firstPage.items, optimisticMessage],
              },
              ...oldData.pages.slice(1),
            ],
          };
        },
      );

      return { previousData, optimisticMessage };
    },

    onSuccess: (serverMessage, variables) => {
      // Replace optimistic message with actual message from server
      queryClient.setQueryData<InfiniteData<CursorPaginatedResponse<Message>>>(
        queryKeys.messages.infinite(conversationId),
        (oldData) => {
          if (!oldData) return oldData;

          return {
            ...oldData,
            pages: oldData.pages.map((page) => ({
              ...page,
              items: page.items.map((m) =>
                m.clientMsgId === variables.clientMsgId ? serverMessage : m,
              ),
            })),
          };
        },
      );
    },

    onError: (_err, variables) => {
      // Mark optimistic message as failed
      queryClient.setQueryData<InfiniteData<CursorPaginatedResponse<Message>>>(
        queryKeys.messages.infinite(conversationId),
        (oldData) => {
          if (!oldData) return oldData;

          return {
            ...oldData,
            pages: oldData.pages.map((page) => ({
              ...page,
              items: page.items.map((m) =>
                m.clientMsgId === variables.clientMsgId ? { ...m, status: 'failed' } : m,
              ),
            })),
          };
        },
      );
    },
  });
}

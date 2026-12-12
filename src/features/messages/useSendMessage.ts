import { useMutation, useQueryClient, type InfiniteData } from '@tanstack/react-query';
import { messagesApi } from './messages.api';
import { queryKeys } from '../../lib/queryKeys';
import { useAuthStore } from '../../stores/authStore';
import type { CursorPaginatedResponse } from '../../types/api.types';
import type { Conversation } from '../../types/conversation.types';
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

      // Gửi qua REST API (backend lưu MongoDB và phát WebSocket realtime tới toàn bộ thành viên)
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
      // Replace optimistic message with actual message from server (tránh trùng nếu WS đến trước)
      queryClient.setQueryData<InfiniteData<CursorPaginatedResponse<Message>>>(
        queryKeys.messages.infinite(conversationId),
        (oldData) => {
          if (!oldData || oldData.pages.length === 0) {
            return {
              pageParams: [null],
              pages: [{ items: [serverMessage], nextCursor: null, hasMore: false }],
            };
          }

          let replaced = false;
          const nextPages = oldData.pages.map((page) => ({
            ...page,
            items: page.items.map((m) => {
              if (m.clientMsgId === variables.clientMsgId || m.id === serverMessage.id) {
                replaced = true;
                return serverMessage;
              }
              return m;
            }),
          }));

          if (!replaced) {
            const firstPage = nextPages[0]!;
            nextPages[0] = {
              ...firstPage,
              items: [...firstPage.items, serverMessage],
            };
          }

          return {
            ...oldData,
            pages: nextPages,
          };
        },
      );

      // Đồng bộ lastMessage ở danh sách hội thoại ngay lập tức cho người gửi
      queryClient.setQueryData<Conversation[]>(queryKeys.conversations.list(), (oldList) => {
        if (!oldList) return oldList;
        const idx = oldList.findIndex((c) => c.id === conversationId);
        if (idx === -1) return oldList;
        const target = oldList[idx]!;
        const updated: Conversation = {
          ...target,
          lastMessage: {
            id: serverMessage.id,
            senderId: serverMessage.senderId,
            senderName: serverMessage.senderName,
            content: serverMessage.content,
            type: serverMessage.type,
            createdAt: serverMessage.createdAt,
            status: serverMessage.status,
          },
          updatedAt: serverMessage.createdAt,
        };
        const nextList = [...oldList];
        nextList.splice(idx, 1);
        return [updated, ...nextList];
      });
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

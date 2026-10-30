import { useMutation, useQueryClient, type InfiniteData } from '@tanstack/react-query';
import { messagesApi } from './messages.api';
import { queryKeys } from '../../lib/queryKeys';
import type { CursorPaginatedResponse } from '../../types/api.types';
import type { Message } from '../../types/message.types';

export function useReaction(conversationId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ messageId, emoji }: { messageId: string; emoji: string }) =>
      messagesApi.toggleReaction(conversationId, messageId, emoji),

    onSuccess: (updatedMessage) => {
      queryClient.setQueryData<InfiniteData<CursorPaginatedResponse<Message>>>(
        queryKeys.messages.infinite(conversationId),
        (oldData) => {
          if (!oldData) return oldData;
          return {
            ...oldData,
            pages: oldData.pages.map((page) => ({
              ...page,
              items: page.items.map((m) =>
                m.id === updatedMessage.id ? { ...m, reactions: updatedMessage.reactions } : m,
              ),
            })),
          };
        },
      );
    },
  });
}

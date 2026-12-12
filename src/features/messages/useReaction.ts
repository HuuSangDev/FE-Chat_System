import { useMutation, useQueryClient, type InfiniteData } from '@tanstack/react-query';
import { toast } from 'sonner';
import { messagesApi } from './messages.api';
import { queryKeys } from '../../lib/queryKeys';
import { useAuthStore } from '../../stores/authStore';
import { normalizeError } from '../../services/http/error';
import type { CursorPaginatedResponse } from '../../types/api.types';
import type { Message, Reaction } from '../../types/message.types';

function toggleReactionList(reactions: Reaction[] = [], emoji: string, userId: string): Reaction[] {
  const existing = reactions.find((r) => r.emoji === emoji);
  if (!existing) {
    return [
      ...reactions,
      {
        emoji,
        count: 1,
        userIds: [userId],
        reactedByMe: true,
      },
    ];
  }

  const alreadyReacted = existing.userIds.includes(userId) || existing.reactedByMe;
  if (alreadyReacted) {
    const nextUserIds = existing.userIds.filter((id) => id !== userId);
    const nextCount = Math.max(0, existing.count - 1);
    if (0 === nextCount && 0 === nextUserIds.length) {
      return reactions.filter((r) => r.emoji !== emoji);
    }
    return reactions.map((r) =>
      r.emoji === emoji
        ? { ...r, userIds: nextUserIds, count: nextCount, reactedByMe: false }
        : r,
    );
  }

  return reactions.map((r) =>
    r.emoji === emoji
      ? {
          ...r,
          userIds: [...r.userIds, userId],
          count: r.count + 1,
          reactedByMe: true,
        }
      : r,
  );
}

export function useReaction(conversationId: string) {
  const queryClient = useQueryClient();
  const currentUserId = useAuthStore((s) => s.user?.id) ?? 'me';

  return useMutation({
    mutationFn: ({ messageId, emoji }: { messageId: string; emoji: string }) =>
      messagesApi.toggleReaction(conversationId, messageId, emoji),

    onMutate: async ({ messageId, emoji }) => {
      await queryClient.cancelQueries({
        queryKey: queryKeys.messages.infinite(conversationId),
      });

      const previousData = queryClient.getQueryData<InfiniteData<CursorPaginatedResponse<Message>>>(
        queryKeys.messages.infinite(conversationId),
      );

      queryClient.setQueryData<InfiniteData<CursorPaginatedResponse<Message>>>(
        queryKeys.messages.infinite(conversationId),
        (oldData) => {
          if (!oldData) return oldData;
          return {
            ...oldData,
            pages: oldData.pages.map((page) => ({
              ...page,
              items: page.items.map((m) =>
                m.id === messageId
                  ? { ...m, reactions: toggleReactionList(m.reactions, emoji, currentUserId) }
                  : m,
              ),
            })),
          };
        },
      );

      return { previousData };
    },

    onSuccess: (updatedMessage) => {
      if (!updatedMessage?.id) return;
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

    onError: (err, _vars, context) => {
      if (context?.previousData) {
        queryClient.setQueryData(queryKeys.messages.infinite(conversationId), context.previousData);
      }
      const normalized = normalizeError(err);
      toast.error(normalized.message || 'Không thể thả cảm xúc cho tin nhắn');
    },
  });
}

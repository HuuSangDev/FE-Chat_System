import { useMutation, useQueryClient, type InfiniteData } from '@tanstack/react-query';
import { toast } from 'sonner';
import { messagesApi } from './messages.api';
import { queryKeys } from '../../lib/queryKeys';
import type { CursorPaginatedResponse } from '../../types/api.types';
import type { Message } from '../../types/message.types';

export function useTranslate(conversationId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ messageId, targetLang }: { messageId: string; targetLang: string }) =>
      messagesApi.translateMessage(conversationId, messageId, targetLang),

    onSuccess: (translation, variables) => {
      queryClient.setQueryData<InfiniteData<CursorPaginatedResponse<Message>>>(
        queryKeys.messages.infinite(conversationId),
        (oldData) => {
          if (!oldData) return oldData;
          return {
            ...oldData,
            pages: oldData.pages.map((page) => ({
              ...page,
              items: page.items.map((m) =>
                m.id === variables.messageId ? { ...m, translation } : m,
              ),
            })),
          };
        },
      );
      toast.success('Đã dịch tin nhắn');
    },

    onError: () => {
      toast.error('Không thể dịch tin nhắn');
    },
  });
}

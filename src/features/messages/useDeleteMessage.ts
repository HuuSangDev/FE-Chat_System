import { useMutation, useQueryClient, type InfiniteData } from '@tanstack/react-query';
import { toast } from 'sonner';
import { messagesApi } from './messages.api';
import { queryKeys } from '../../lib/queryKeys';
import { normalizeError } from '../../services/http/error';
import type { CursorPaginatedResponse } from '../../types/api.types';
import type { Message } from '../../types/message.types';

export interface DeleteMessageParams {
  messageId: string;
  scope?: 'me' | 'all';
}

export function useDeleteMessage(conversationId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (params: string | DeleteMessageParams) => {
      const messageId = typeof params === 'string' ? params : params.messageId;
      const scope = typeof params === 'string' ? 'me' : params.scope || 'me';
      return messagesApi.deleteMessage(conversationId, messageId, scope);
    },

    onSuccess: (_, params) => {
      const messageId = typeof params === 'string' ? params : params.messageId;
      const scope = typeof params === 'string' ? 'me' : params.scope || 'me';

      queryClient.setQueryData<InfiniteData<CursorPaginatedResponse<Message>>>(
        queryKeys.messages.infinite(conversationId),
        (oldData) => {
          if (!oldData) return oldData;
          return {
            ...oldData,
            pages: oldData.pages.map((page) => ({
              ...page,
              items:
                scope === 'all'
                  ? page.items.map((m) =>
                      m.id === messageId
                        ? { ...m, isRecalled: true, content: 'Tin nhắn đã được thu hồi' }
                        : m,
                    )
                  : page.items.filter((m) => m.id !== messageId),
            })),
          };
        },
      );

      toast.success(scope === 'all' ? 'Đã thu hồi tin nhắn cho mọi người' : 'Đã xóa tin nhắn');
    },

    onError: (err) => {
      const normalized = normalizeError(err);
      if (normalized.status === 422 || normalized.code === 1023) {
        toast.error('Đã hết thời hạn thu hồi tin nhắn');
        return;
      }
      toast.error(normalized.message || 'Không thể xóa tin nhắn');
    },
  });
}

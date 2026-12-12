import { useMutation, useQueryClient, type InfiniteData } from '@tanstack/react-query';
import { toast } from 'sonner';
import { messagesApi } from './messages.api';
import { queryKeys } from '../../lib/queryKeys';
import { useDraftStore } from '../../stores/draftStore';
import { normalizeError } from '../../services/http/error';
import type { CursorPaginatedResponse } from '../../types/api.types';
import type { Message } from '../../types/message.types';

export function useEditMessage(conversationId: string) {
  const queryClient = useQueryClient();
  const setEditingMessage = useDraftStore((s) => s.setEditingMessage);

  return useMutation({
    mutationFn: ({ messageId, content }: { messageId: string; content: string }) =>
      messagesApi.editMessage(conversationId, messageId, content),

    onSuccess: (updatedMessage) => {
      setEditingMessage(null);
      queryClient.setQueryData<InfiniteData<CursorPaginatedResponse<Message>>>(
        queryKeys.messages.infinite(conversationId),
        (oldData) => {
          if (!oldData) return oldData;
          return {
            ...oldData,
            pages: oldData.pages.map((page) => ({
              ...page,
              items: page.items.map((m) =>
                m.id === updatedMessage.id ? updatedMessage : m,
              ),
            })),
          };
        },
      );
      toast.success('Đã cập nhật tin nhắn');
    },

    onError: (err) => {
      const normalized = normalizeError(err);
      if (normalized.status === 422 || normalized.code === 1020) {
        toast.error('Đã hết thời hạn chỉnh sửa tin nhắn');
        return;
      }
      toast.error(normalized.message || 'Không thể sửa tin nhắn');
    },
  });
}

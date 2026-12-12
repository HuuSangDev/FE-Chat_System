import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { messagesApi } from './messages.api';
import { queryKeys } from '../../lib/queryKeys';
import { normalizeError } from '../../services/http/error';

export function useForwardMessage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      messageId,
      conversationIds,
    }: {
      messageId: string;
      conversationIds: string[];
    }) => messagesApi.forwardMessage(messageId, conversationIds),

    onSuccess: (res) => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.conversations.all });
      if (res.successCount > 0 && 0 === res.failureCount) {
        toast.success(`Đã chuyển tiếp tới ${res.successCount} hội thoại`);
      } else if (res.successCount > 0 && res.failureCount > 0) {
        toast.warning(
          `Chuyển tiếp thành công ${res.successCount}/${res.totalRequested} hội thoại (${res.failureCount} thất bại)`,
        );
      } else {
        toast.error('Không thể chuyển tiếp tin nhắn tới các hội thoại đã chọn');
      }
    },

    onError: (err) => {
      const normalized = normalizeError(err);
      toast.error(normalized.message || 'Chuyển tiếp tin nhắn thất bại');
    },
  });
}

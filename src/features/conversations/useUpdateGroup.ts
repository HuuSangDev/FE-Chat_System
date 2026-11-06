import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { conversationsApi } from './conversations.api';
import { queryKeys } from '../../lib/queryKeys';
import { normalizeError } from '../../services/http/error';
import type { UpdateGroupConversationRequest } from '../../types/conversation.types';

export function useUpdateGroup(conversationId: string, onSuccessCallback?: () => void) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: UpdateGroupConversationRequest) =>
      conversationsApi.updateGroup(conversationId, request),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.conversations.all });
      void queryClient.invalidateQueries({ queryKey: queryKeys.conversations.detail(conversationId) });
      toast.success('Cập nhật nhóm thành công!');
      if (onSuccessCallback) onSuccessCallback();
    },
    onError: (err) => {
      const normalized = normalizeError(err);
      toast.error(normalized.message || 'Không thể cập nhật thông tin nhóm');
    },
  });
}

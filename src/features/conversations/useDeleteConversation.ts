import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { conversationsApi } from './conversations.api';
import { queryKeys } from '../../lib/queryKeys';
import { normalizeError } from '../../services/http/error';

export function useDeleteConversation(conversationId: string, onSuccessCallback?: () => void) {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  return useMutation({
    mutationFn: () => conversationsApi.deleteOrHideConversation(conversationId),
    onSuccess: (res) => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.conversations.all });
      if (res.action === 'DISBANDED') {
        toast.success('Đã giải tán nhóm trò chuyện');
      } else {
        toast.success('Đã ẩn cuộc trò chuyện');
      }
      if (onSuccessCallback) onSuccessCallback();
      navigate('/chats');
    },
    onError: (err) => {
      const normalized = normalizeError(err);
      toast.error(normalized.message || 'Thao tác xóa/ẩn thất bại');
    },
  });
}


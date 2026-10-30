import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { conversationsApi } from './conversations.api';
import { queryKeys } from '../../lib/queryKeys';
import { normalizeError } from '../../services/http/error';
import type { CreateGroupPayload } from '../../types/conversation.types';

export function useCreateGroup(onSuccessCallback?: () => void) {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  return useMutation({
    mutationFn: (payload: CreateGroupPayload) => conversationsApi.createGroup(payload),
    onSuccess: (newGroup) => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.conversations.all });
      toast.success('Tạo nhóm thành công!');
      if (onSuccessCallback) onSuccessCallback();
      navigate(`/chats/${newGroup.id}`);
    },
    onError: (err) => {
      const normalized = normalizeError(err);
      toast.error(normalized.message || 'Không thể tạo nhóm');
    },
  });
}

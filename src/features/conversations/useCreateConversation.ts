import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { conversationsApi } from './conversations.api';
import { queryKeys } from '../../lib/queryKeys';
import { normalizeError } from '../../services/http/error';
import type { CreateConversationRequest, ConversationResponse } from '../../types/conversation.types';

export function useCreateConversation(onSuccessCallback?: (conv: ConversationResponse) => void) {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const mutation = useMutation({
    mutationFn: (request: CreateConversationRequest) =>
      conversationsApi.createConversation(request),
    onSuccess: (newConv) => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.conversations.all });
      if (onSuccessCallback) {
        onSuccessCallback(newConv);
      }
      navigate(`/chats/${newConv.id}`);
    },
    onError: (err) => {
      const normalized = normalizeError(err);
      toast.error(normalized.message || 'Không thể tạo cuộc trò chuyện');
    },
  });

  const startDirectChat = (userId: string) => {
    mutation.mutate({
      userId,
      type: 'DIRECT',
    });
  };

  return {
    ...mutation,
    createConversation: mutation.mutate,
    createConversationAsync: mutation.mutateAsync,
    startDirectChat,
  };
}


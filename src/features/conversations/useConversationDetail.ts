import { useQuery } from '@tanstack/react-query';
import { conversationsApi } from './conversations.api';
import { queryKeys } from '../../lib/queryKeys';

export function useConversationDetail(conversationId: string) {
  return useQuery({
    queryKey: queryKeys.conversations.detail(conversationId),
    queryFn: () => conversationsApi.getConversationById(conversationId),
    enabled: !!conversationId,
  });
}


import { useQuery } from '@tanstack/react-query';
import { messagesApi } from './messages.api';
import { queryKeys } from '../../lib/queryKeys';

export function useThread(parentMessageId: string | null) {
  return useQuery({
    queryKey: queryKeys.messages.thread(parentMessageId ?? ''),
    queryFn: () => (parentMessageId ? messagesApi.getThreadMessages(parentMessageId) : Promise.resolve([])),
    enabled: !!parentMessageId,
  });
}

import { useInfiniteQuery, useQuery, useQueryClient, type InfiniteData } from '@tanstack/react-query';
import { useMemo } from 'react';
import { messagesApi } from './messages.api';
import { queryKeys } from '../../lib/queryKeys';
import { useSocketEvent } from '../../hooks/socket/useSocketEvent';
import type { CursorPaginatedResponse } from '../../types/api.types';
import type { Message } from '../../types/message.types';
import type { MessageNewEvent } from '../../types/socket.types';

export function useThread(parentMessageId: string | null) {
  const queryClient = useQueryClient();

  const parentQuery = useQuery({
    queryKey: ['messages', 'detail', parentMessageId ?? ''] as const,
    queryFn: () =>
      parentMessageId ? messagesApi.getMessageById(parentMessageId) : Promise.resolve(null),
    enabled: Boolean(parentMessageId),
  });

  const repliesQuery = useInfiniteQuery({
    queryKey: queryKeys.messages.thread(parentMessageId ?? ''),
    queryFn: ({ pageParam }) =>
      parentMessageId
        ? messagesApi.getThreadMessages(parentMessageId, { cursor: pageParam, limit: 20 })
        : Promise.resolve({ items: [], nextCursor: null, hasMore: false }),
    initialPageParam: null as string | null,
    getNextPageParam: (lastPage) => (lastPage.hasMore ? lastPage.nextCursor : undefined),
    enabled: Boolean(parentMessageId),
  });

  useSocketEvent<MessageNewEvent>('MESSAGE_NEW', (event) => {
    if (!parentMessageId) return;
    if (event.message.replyTo?.id !== parentMessageId) return;

    queryClient.setQueryData<InfiniteData<CursorPaginatedResponse<Message>>>(
      queryKeys.messages.thread(parentMessageId),
      (oldData) => {
        if (!oldData || oldData.pages.length === 0) {
          return {
            pageParams: [null],
            pages: [{ items: [event.message], nextCursor: null, hasMore: false }],
          };
        }
        const exists = oldData.pages.some((p) =>
          p.items.some(
            (m) =>
              m.id === event.message.id ||
              (event.message.clientMsgId && m.clientMsgId === event.message.clientMsgId),
          ),
        );
        if (exists) return oldData;

        const lastIdx = oldData.pages.length - 1;
        const nextPages = oldData.pages.map((page, idx) =>
          idx === lastIdx ? { ...page, items: [...page.items, event.message] } : page,
        );
        return { ...oldData, pages: nextPages };
      },
    );
  });

  const replies = useMemo(() => {
    const pages = repliesQuery.data?.pages ?? [];
    const seen = new Set<string>();
    const list: Message[] = [];
    for (const page of pages) {
      for (const item of page.items) {
        if (!seen.has(item.id)) {
          seen.add(item.id);
          list.push(item);
        }
      }
    }
    return list;
  }, [repliesQuery.data?.pages]);

  return {
    parentMessage: parentQuery.data ?? null,
    replies,
    isLoading: parentQuery.isLoading || repliesQuery.isLoading,
    hasNextPage: repliesQuery.hasNextPage,
    fetchNextPage: repliesQuery.fetchNextPage,
    isFetchingNextPage: repliesQuery.isFetchingNextPage,
  };
}

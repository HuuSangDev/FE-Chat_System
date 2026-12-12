import { useMemo } from 'react';
import { useInfiniteQuery, useQueryClient } from '@tanstack/react-query';
import { conversationsApi } from './conversations.api';
import { queryKeys } from '../../lib/queryKeys';
import { useDebounce } from '../../hooks/useDebounce';
import { useSocketEvent } from '../../hooks/socket/useSocketEvent';
import { usePresenceStore } from '../../stores/presenceStore';
import { mapConversationMemberToParticipant, type Participant } from '../../types/conversation.types';
import type { ConversationUpdatedEvent, MemberAddedEvent } from '../../types/socket.types';

export function useConversationMembers(conversationId: string, searchQuery = '', pageSize = 20) {
  const queryClient = useQueryClient();
  const debouncedQuery = useDebounce(searchQuery.trim(), 250);
  const presences = usePresenceStore((s) => s.presences);
  const isValidConv = Boolean(conversationId) && 'new' !== conversationId;

  const query = useInfiniteQuery({
    queryKey: [...queryKeys.conversations.members(conversationId), debouncedQuery],
    queryFn: async ({ pageParam }) =>
      await conversationsApi.getMembers(conversationId, {
        cursor: pageParam,
        limit: pageSize,
        q: debouncedQuery,
      }),
    initialPageParam: null as string | null,
    getNextPageParam: (lastPage) => (lastPage.hasNext ? (lastPage.nextCursor ?? undefined) : undefined),
    enabled: isValidConv,
  });

  // Realtime: cập nhật lại danh sách khi có thành viên mới được thêm (member.added)
  useSocketEvent<MemberAddedEvent>('MEMBER_ADDED', (event) => {
    if (event.conversationId !== conversationId) return;
    void queryClient.invalidateQueries({ queryKey: queryKeys.conversations.members(conversationId) });
    void queryClient.invalidateQueries({ queryKey: queryKeys.conversations.detail(conversationId) });
  });

  useSocketEvent<ConversationUpdatedEvent>('CONVERSATION_UPDATED', (event) => {
    if (event.conversationId !== conversationId) return;
    void queryClient.invalidateQueries({ queryKey: queryKeys.conversations.detail(conversationId) });
  });

  const members: Participant[] = useMemo(() => {
    const pages = query.data?.pages ?? [];
    const seen = new Set<string>();
    const merged: Participant[] = [];

    for (const page of pages) {
      for (const item of page.items ?? []) {
        if (seen.has(item.userId)) continue;
        seen.add(item.userId);
        const mapped = mapConversationMemberToParticipant(item);
        const livePresence = presences[item.userId];
        if (livePresence) {
          mapped.status = livePresence.status;
        }
        merged.push(mapped);
      }
    }

    return merged;
  }, [query.data?.pages, presences]);

  const totalCount = query.data?.pages[0]?.totalCount ?? members.length;

  return {
    ...query,
    members,
    totalCount,
  };
}

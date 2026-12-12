import { useInfiniteQuery, useQueryClient, type InfiniteData } from '@tanstack/react-query';
import { useEffect, useMemo } from 'react';
import { messagesApi } from './messages.api';
import { conversationsApi } from '../conversations/conversations.api';
import { queryKeys } from '../../lib/queryKeys';
import { socketClient } from '../../services/socket/SocketClient';
import { useSocketEvent } from '../../hooks/socket/useSocketEvent';
import { useAuthStore } from '../../stores/authStore';
import type { CursorPaginatedResponse } from '../../types/api.types';
import type { Message } from '../../types/message.types';
import type {
  MessageNewEvent,
  MessageStatusEvent,
  MessageEditedEvent,
  MessageRecalledEvent,
  ReactionUpdatedEvent,
} from '../../types/socket.types';

export function useMessages(conversationId: string) {
  const queryClient = useQueryClient();
  const isValidConv = !!conversationId && conversationId !== 'new';

  const query = useInfiniteQuery({
    queryKey: queryKeys.messages.infinite(conversationId),
    queryFn: ({ pageParam }) =>
      messagesApi.getMessages(conversationId, {
        cursor: pageParam,
        limit: 30,
      }),
    initialPageParam: null as string | null,
    getNextPageParam: (lastPage) => (lastPage.hasMore ? lastPage.nextCursor : undefined),
    enabled: isValidConv,
  });

  // Subscribe to conversation topic via STOMP
  useEffect(() => {
    if (!isValidConv) return;
    const unsub = socketClient.subscribeConversation(conversationId);
    void conversationsApi.markAsRead(conversationId);
    return () => {
      unsub();
    };
  }, [conversationId, isValidConv]);

  // Socket: Realtime MESSAGE_NEW
  useSocketEvent<MessageNewEvent>('MESSAGE_NEW', (event) => {
    if (event.conversationId !== conversationId) {
      // Đánh dấu cache của các phòng chat khác là stale để khi click vào luôn thấy tin mới nhất
      void queryClient.invalidateQueries({ queryKey: queryKeys.messages.infinite(event.conversationId) });
      return;
    }

    queryClient.setQueryData<InfiniteData<CursorPaginatedResponse<Message>>>(
      queryKeys.messages.infinite(conversationId),
      (oldData) => {
        if (!oldData || oldData.pages.length === 0) {
          return {
            pageParams: [null],
            pages: [
              {
                items: [event.message],
                nextCursor: null,
                hasMore: false,
              },
            ],
          };
        }

        // Kiểm tra xem tin nhắn đã tồn tại trong bất kỳ page nào chưa (tránh trùng khi optimistic + WS)
        let found = false;
        const updatedPages = oldData.pages.map((page) => {
          const idx = page.items.findIndex(
            (m) =>
              (event.message.clientMsgId && m.clientMsgId === event.message.clientMsgId) ||
              (event.message.id && m.id === event.message.id),
          );
          if (idx === -1) return page;
          found = true;
          const nextItems = [...page.items];
          nextItems[idx] = {
            ...page.items[idx],
            ...event.message,
            senderName: event.message.senderName || page.items[idx]?.senderName || '',
            senderAvatar: event.message.senderAvatar || page.items[idx]?.senderAvatar,
          };
          return { ...page, items: nextItems };
        });

        if (found) {
          return { ...oldData, pages: updatedPages };
        }

        const firstPage = oldData.pages[0]!;
        const replyParentId = event.message.replyTo?.id;
        const nextPages = [
          {
            ...firstPage,
            items: [...firstPage.items, event.message],
          },
          ...oldData.pages.slice(1),
        ];

        return {
          ...oldData,
          pages: replyParentId
            ? nextPages.map((page) => ({
                ...page,
                items: page.items.map((m) =>
                  m.id === replyParentId
                    ? { ...m, threadCount: (m.threadCount ?? 0) + 1 }
                    : m,
                ),
              }))
            : nextPages,
        };
      },
    );

    if ('system' === event.message.type) {
      void queryClient.invalidateQueries({ queryKey: queryKeys.conversations.detail(conversationId) });
      void queryClient.invalidateQueries({ queryKey: queryKeys.conversations.members(conversationId) });
    }
  });

  // Socket: Realtime MESSAGE_STATUS (sent, delivered, read)
  useSocketEvent<MessageStatusEvent>('MESSAGE_STATUS', (event) => {
    if (event.conversationId !== conversationId) return;

    queryClient.setQueryData<InfiniteData<CursorPaginatedResponse<Message>>>(
      queryKeys.messages.infinite(conversationId),
      (oldData) => {
        if (!oldData) return oldData;

        return {
          ...oldData,
          pages: oldData.pages.map((page) => ({
            ...page,
            items: page.items.map((m) => {
              if (m.id === event.messageId || (event.clientMsgId && m.clientMsgId === event.clientMsgId)) {
                return { ...m, status: event.status };
              }
              return m;
            }),
          })),
        };
      },
    );
  });

  // Socket: Realtime MESSAGE_EDITED
  useSocketEvent<MessageEditedEvent>('MESSAGE_EDITED', (event) => {
    if (event.conversationId !== conversationId) return;

    queryClient.setQueryData<InfiniteData<CursorPaginatedResponse<Message>>>(
      queryKeys.messages.infinite(conversationId),
      (oldData) => {
        if (!oldData) return oldData;

        return {
          ...oldData,
          pages: oldData.pages.map((page) => ({
            ...page,
            items: page.items.map((m) =>
              m.id === event.messageId
                ? { ...m, content: event.content, isEdited: true, updatedAt: event.updatedAt }
                : m,
            ),
          })),
        };
      },
    );
  });

  // Socket: Realtime MESSAGE_RECALLED
  useSocketEvent<MessageRecalledEvent>('MESSAGE_RECALLED', (event) => {
    if (event.conversationId !== conversationId) return;

    queryClient.setQueryData<InfiniteData<CursorPaginatedResponse<Message>>>(
      queryKeys.messages.infinite(conversationId),
      (oldData) => {
        if (!oldData) return oldData;

        return {
          ...oldData,
          pages: oldData.pages.map((page) => ({
            ...page,
            items: page.items.map((m) =>
              m.id === event.messageId
                ? { ...m, isRecalled: true, content: 'Tin nhắn đã được thu hồi' }
                : m,
            ),
          })),
        };
      },
    );
  });

  // Socket: Realtime REACTION_UPDATED
  useSocketEvent<ReactionUpdatedEvent>('REACTION_UPDATED', (event) => {
    if (event.conversationId !== conversationId) return;

    const currentUserId = useAuthStore.getState().user?.id;
    const normalizedReactions = (event.reactions ?? []).map((r) => ({
      ...r,
      reactedByMe: currentUserId ? Boolean(r.userIds?.includes(currentUserId)) : r.reactedByMe,
    }));

    queryClient.setQueryData<InfiniteData<CursorPaginatedResponse<Message>>>(
      queryKeys.messages.infinite(conversationId),
      (oldData) => {
        if (!oldData) return oldData;

        return {
          ...oldData,
          pages: oldData.pages.map((page) => ({
            ...page,
            items: page.items.map((m) =>
              m.id === event.messageId ? { ...m, reactions: normalizedReactions } : m,
            ),
          })),
        };
      },
    );
  });

  // Flatten all pages (pages[0] là trang mới nhất, pages[1..] là các trang cũ hơn) theo thứ tự thời gian tăng dần
  const messages = useMemo(() => {
    const pages = query.data?.pages ?? [];
    if (pages.length === 0) return [];

    const ordered = [...pages].reverse().flatMap((page) => page.items);
    const seen = new Set<string>();
    const deduped: Message[] = [];

    for (const msg of ordered) {
      const key = msg.id && !msg.id.startsWith('temp-') ? msg.id : msg.clientMsgId;
      if (key && seen.has(key)) continue;
      if (key) seen.add(key);
      deduped.push(msg);
    }

    return deduped;
  }, [query.data?.pages]);

  return {
    ...query,
    messages,
  };
}

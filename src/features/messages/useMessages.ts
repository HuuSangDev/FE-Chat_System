import { useInfiniteQuery, useQueryClient, type InfiniteData } from '@tanstack/react-query';
import { useEffect } from 'react';
import { messagesApi } from './messages.api';
import { conversationsApi } from '../conversations/conversations.api';
import { queryKeys } from '../../lib/queryKeys';
import { socketClient } from '../../services/socket/SocketClient';
import { useSocketEvent } from '../../hooks/socket/useSocketEvent';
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
    if (event.conversationId !== conversationId) return;

    queryClient.setQueryData<InfiniteData<CursorPaginatedResponse<Message>>>(
      queryKeys.messages.infinite(conversationId),
      (oldData) => {
        if (!oldData || oldData.pages.length === 0) return oldData;

        const firstPage = oldData.pages[0];
        if (!firstPage) return oldData;

        // Check if message is already in cache via clientMsgId (from optimistic update)
        const existingIndex = firstPage.items.findIndex(
          (m) => m.clientMsgId === event.message.clientMsgId || m.id === event.message.id,
        );

        let updatedFirstPageItems: Message[];
        if (existingIndex !== -1) {
          // Replace optimistic message with confirmed server message
          updatedFirstPageItems = [...firstPage.items];
          updatedFirstPageItems[existingIndex] = event.message;
        } else {
          // Add newly incoming message to bottom of list
          updatedFirstPageItems = [...firstPage.items, event.message];
        }

        return {
          ...oldData,
          pages: [
            {
              ...firstPage,
              items: updatedFirstPageItems,
            },
            ...oldData.pages.slice(1),
          ],
        };
      },
    );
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

    queryClient.setQueryData<InfiniteData<CursorPaginatedResponse<Message>>>(
      queryKeys.messages.infinite(conversationId),
      (oldData) => {
        if (!oldData) return oldData;

        return {
          ...oldData,
          pages: oldData.pages.map((page) => ({
            ...page,
            items: page.items.map((m) =>
              m.id === event.messageId ? { ...m, reactions: event.reactions } : m,
            ),
          })),
        };
      },
    );
  });

  // Flatten all pages items into chronological message array
  const messages = query.data?.pages.flatMap((page) => page.items) ?? [];

  return {
    ...query,
    messages,
  };
}

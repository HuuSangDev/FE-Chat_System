import { useQuery, useQueryClient } from '@tanstack/react-query';
import { conversationsApi } from './conversations.api';
import { queryKeys } from '../../lib/queryKeys';
import { useSocketEvent } from '../../hooks/socket/useSocketEvent';
import type { Conversation } from '../../types/conversation.types';
import type {
  MessageNewEvent,
  UnreadUpdatedEvent,
  ConversationUpdatedEvent,
  ConversationDisbandedEvent,
} from '../../types/socket.types';

export function useConversations(filter?: string) {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: queryKeys.conversations.list(filter),
    queryFn: () => conversationsApi.getConversations(filter),
  });

  // Socket: Update conversation's lastMessage & unread count in real-time
  useSocketEvent<MessageNewEvent>('MESSAGE_NEW', (event) => {
    queryClient.setQueryData<Conversation[]>(
      queryKeys.conversations.list(filter),
      (oldList) => {
        if (!oldList) return oldList;

        const convIndex = oldList.findIndex((c) => c.id === event.conversationId);
        if (convIndex === -1) {
          // If conversation is new, refetch list
          void queryClient.invalidateQueries({ queryKey: queryKeys.conversations.all });
          return oldList;
        }

        const targetConv = oldList[convIndex]!;
        const updatedConv: Conversation = {
          ...targetConv,
          lastMessage: {
            id: event.message.id,
            senderId: event.message.senderId,
            senderName: event.message.senderName,
            content: event.message.content,
            type: event.message.type,
            createdAt: event.message.createdAt,
            status: event.message.status,
          },
          updatedAt: event.message.createdAt,
          unreadCount: targetConv.unreadCount + 1,
        };

        // Move active conversation to the top
        const newList = [...oldList];
        newList.splice(convIndex, 1);
        return [updatedConv, ...newList];
      },
    );
  });

  // Socket: Sync unread counts
  useSocketEvent<UnreadUpdatedEvent>('UNREAD_UPDATED', (event) => {
    queryClient.setQueryData<Conversation[]>(
      queryKeys.conversations.list(filter),
      (oldList) => {
        if (!oldList) return oldList;
        return oldList.map((c) =>
          c.id === event.conversationId ? { ...c, unreadCount: event.unreadCount } : c,
        );
      },
    );
  });

  // Socket: Realtime group info update
  useSocketEvent<ConversationUpdatedEvent>('CONVERSATION_UPDATED', (event) => {
    queryClient.setQueryData<Conversation[]>(
      queryKeys.conversations.list(filter),
      (oldList) => {
        if (!oldList) return oldList;
        return oldList.map((c) =>
          c.id === event.conversationId
            ? {
                ...c,
                title: event.detail.name || c.title,
                avatarUrl: event.detail.avatar || c.avatarUrl,
                description: event.detail.description || c.description,
              }
            : c,
        );
      },
    );
  });

  // Socket: Realtime group disbanded
  useSocketEvent<ConversationDisbandedEvent>('CONVERSATION_DISBANDED', (event) => {
    queryClient.setQueryData<Conversation[]>(
      queryKeys.conversations.list(filter),
      (oldList) => {
        if (!oldList) return oldList;
        return oldList.filter((c) => c.id !== event.conversationId);
      },
    );
  });

  return query;
}

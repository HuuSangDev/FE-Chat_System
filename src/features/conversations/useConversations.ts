import { useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { conversationsApi } from './conversations.api';
import { queryKeys } from '../../lib/queryKeys';
import { useSocketEvent } from '../../hooks/socket/useSocketEvent';
import { useAuthStore } from '../../stores/authStore';
import type { Conversation } from '../../types/conversation.types';
import type {
  MessageNewEvent,
  UnreadUpdatedEvent,
  ConversationUpdatedEvent,
  ConversationDisbandedEvent,
  MemberAddedEvent,
  MemberRemovedEvent,
  MemberUpdatedEvent,
  MessageReadEvent,
} from '../../types/socket.types';

function playNotificationTone(): void {
  if ('undefined' === typeof window) return;
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(660, ctx.currentTime);
    gain.gain.setValueAtTime(0.05, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.16);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.16);
    window.setTimeout(() => {
      void ctx.close().catch(() => {});
    }, 250);
  } catch {
    // Ignore autoplay / AudioContext restrictions in headless or non-interactive environments
  }
}

export function useConversations(filter?: string | { archived?: boolean }) {
  const queryClient = useQueryClient();
  const isArchivedFilter =
    'string' === typeof filter ? 'archived' === filter : Boolean(filter?.archived);
  const queryFilterKey =
    'string' === typeof filter ? filter : filter ? (isArchivedFilter ? 'archived' : 'active') : undefined;
  const apiParams =
    'string' === typeof filter ? ('archived' === filter ? { archived: true } : filter) : filter;

  const query = useQuery({
    queryKey: queryKeys.conversations.list(queryFilterKey),
    queryFn: () => conversationsApi.getConversations(apiParams),
  });

  // Socket: Update conversation's lastMessage & unread count in real-time
  useSocketEvent<MessageNewEvent>('MESSAGE_NEW', (event) => {
    const currentUserId = useAuthStore.getState().user?.id;
    const isSelf = Boolean(currentUserId && event.message.senderId === currentUserId);
    const isViewingConv =
      typeof window !== 'undefined' && window.location.pathname === `/chats/${event.conversationId}`;

    let shouldInvalidate = false;
    let shouldNotify = false;
    let matchedTitle = '';

    queryClient.setQueryData<Conversation[]>(
      queryKeys.conversations.list(queryFilterKey),
      (oldList) => {
        if (!oldList) {
          shouldInvalidate = true;
          return oldList;
        }

        const convIndex = oldList.findIndex((c) => c.id === event.conversationId);
        if (convIndex === -1) {
          shouldInvalidate = true;
          return oldList;
        }

        const targetConv = oldList[convIndex]!;
        if (!isSelf && !isViewingConv && !targetConv.isMuted) {
          shouldNotify = true;
          matchedTitle = targetConv.title;
        }

        // Auto-unarchive when receiving new message and NOT muted
        if (isArchivedFilter && !targetConv.isMuted) {
          shouldInvalidate = true;
          return oldList.filter((c) => c.id !== event.conversationId);
        }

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
          unreadCount: isSelf || isViewingConv ? targetConv.unreadCount : targetConv.unreadCount + 1,
        };

        // Keep pinned conversations above unpinned ones, and move within respective section
        const newList = oldList.filter((c) => c.id !== event.conversationId);
        if (updatedConv.isPinned) {
          return [updatedConv, ...newList];
        }
        const firstUnpinnedIndex = newList.findIndex((c) => !c.isPinned);
        if (firstUnpinnedIndex === -1) {
          return [...newList, updatedConv];
        }
        newList.splice(firstUnpinnedIndex, 0, updatedConv);
        return newList;
      },
    );

    if (shouldNotify) {
      playNotificationTone();
      const preview =
        'text' === event.message.type ? event.message.content : `[${event.message.type.toUpperCase()}]`;
      toast.info(`${matchedTitle}: ${preview}`);
    }

    if (shouldInvalidate) {
      void queryClient.invalidateQueries({ queryKey: queryKeys.conversations.all });
    }
  });

  // Socket: Sync unread counts
  useSocketEvent<UnreadUpdatedEvent>('UNREAD_UPDATED', (event) => {
    queryClient.setQueryData<Conversation[]>(
      queryKeys.conversations.list(queryFilterKey),
      (oldList) => {
        if (!oldList) return oldList;
        return oldList.map((c) =>
          c.id === event.conversationId ? { ...c, unreadCount: event.unreadCount } : c,
        );
      },
    );
  });

  // Socket: Sync read state across devices
  useSocketEvent<MessageReadEvent>('MESSAGE_READ', (event) => {
    const currentUserId = useAuthStore.getState().user?.id;
    if (!currentUserId || event.userId !== currentUserId) return;

    queryClient.setQueryData<Conversation[]>(
      queryKeys.conversations.list(queryFilterKey),
      (oldList) => {
        if (!oldList) return oldList;
        return oldList.map((c) =>
          c.id === event.conversationId ? { ...c, unreadCount: event.unreadCount } : c,
        );
      },
    );
  });

  // Socket: Realtime group/conversation info update (hoặc cuộc trò chuyện mới được tạo)
  useSocketEvent<ConversationUpdatedEvent>('CONVERSATION_UPDATED', (event) => {
    let foundInList = false;
    queryClient.setQueryData<Conversation[]>(
      queryKeys.conversations.list(queryFilterKey),
      (oldList) => {
        if (!oldList) return oldList;
        return oldList.map((c) => {
          if (c.id !== event.conversationId) return c;
          foundInList = true;
          return {
            ...c,
            title: event.detail.name || c.title,
            avatarUrl: event.detail.avatar || c.avatarUrl,
            description: event.detail.description ?? c.description,
            addMemberPolicy: event.detail.addMemberPolicy ?? c.addMemberPolicy,
          };
        });
      },
    );

    if (!foundInList) {
      void queryClient.invalidateQueries({ queryKey: queryKeys.conversations.all });
    } else {
      void queryClient.invalidateQueries({ queryKey: queryKeys.conversations.detail(event.conversationId) });
    }
  });

  // Socket: Realtime member added to group
  useSocketEvent<MemberAddedEvent>('MEMBER_ADDED', (event) => {
    void queryClient.invalidateQueries({ queryKey: queryKeys.conversations.all });
    void queryClient.invalidateQueries({ queryKey: queryKeys.conversations.detail(event.conversationId) });
    void queryClient.invalidateQueries({ queryKey: queryKeys.conversations.members(event.conversationId) });
  });

  // Socket: Realtime member removed / left
  useSocketEvent<MemberRemovedEvent>('MEMBER_REMOVED', (event) => {
    const currentUserId = useAuthStore.getState().user?.id;
    if (currentUserId && event.removedUserId === currentUserId) {
      queryClient.setQueryData<Conversation[]>(
        queryKeys.conversations.list(queryFilterKey),
        (oldList) => (oldList ? oldList.filter((c) => c.id !== event.conversationId) : oldList),
      );
      void queryClient.invalidateQueries({ queryKey: queryKeys.conversations.all });
      return;
    }

    void queryClient.invalidateQueries({ queryKey: queryKeys.conversations.detail(event.conversationId) });
    void queryClient.invalidateQueries({ queryKey: queryKeys.conversations.members(event.conversationId) });
  });

  // Socket: Realtime member role updated
  useSocketEvent<MemberUpdatedEvent>('MEMBER_UPDATED', (event) => {
    const currentUserId = useAuthStore.getState().user?.id;
    if (currentUserId && (event.userId === currentUserId || event.previousOwnerId === currentUserId)) {
      const nextMyRole =
        event.userId === currentUserId
          ? (event.role.toLowerCase() as 'owner' | 'admin' | 'member')
          : ((event.previousOwnerRole?.toLowerCase() ?? 'admin') as 'owner' | 'admin' | 'member');

      queryClient.setQueryData<Conversation[]>(
        queryKeys.conversations.list(queryFilterKey),
        (oldList) =>
          oldList
            ? oldList.map((c) => (c.id === event.conversationId ? { ...c, myRole: nextMyRole } : c))
            : oldList,
      );
    }

    void queryClient.invalidateQueries({ queryKey: queryKeys.conversations.detail(event.conversationId) });
    void queryClient.invalidateQueries({ queryKey: queryKeys.conversations.members(event.conversationId) });
  });

  // Socket: Realtime group disbanded
  useSocketEvent<ConversationDisbandedEvent>('CONVERSATION_DISBANDED', (event) => {
    queryClient.setQueryData<Conversation[]>(
      queryKeys.conversations.list(queryFilterKey),
      (oldList) => {
        if (!oldList) return oldList;
        return oldList.filter((c) => c.id !== event.conversationId);
      },
    );
  });

  return query;
}

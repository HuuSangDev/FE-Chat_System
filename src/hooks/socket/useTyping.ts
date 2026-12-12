import { useEffect, useRef, useCallback } from 'react';
import { socketClient } from '../../services/socket/SocketClient';
import { useAuthStore } from '../../stores/authStore';
import { useTypingStore } from '../../stores/typingStore';
import { useSocketEvent } from './useSocketEvent';
import type { MessageNewEvent, TypingEvent } from '../../types/socket.types';

export function useTyping(conversationId: string) {
  const user = useAuthStore((s) => s.user);
  const typingMap = useTypingStore((s) => s.typingMap);
  const setUserTyping = useTypingStore((s) => s.setUserTyping);
  const cleanExpiredTyping = useTypingStore((s) => s.cleanExpiredTyping);

  const timeoutRef = useRef<number | null>(null);
  const isTypingRef = useRef(false);
  const lastSentAtRef = useRef(0);

  // Subscribe to TYPING events from socket
  useSocketEvent<TypingEvent>('TYPING', (event) => {
    if (event.conversationId === conversationId && event.userId !== user?.id) {
      setUserTyping(
        event.conversationId,
        {
          userId: event.userId,
          userName: event.userName || 'Ai đó',
          userAvatar: event.userAvatar,
        },
        event.isTyping,
      );
    }
  });

  // Clear typing immediately when a user sends a message
  useSocketEvent<MessageNewEvent>('MESSAGE_NEW', (event) => {
    if (event.conversationId === conversationId && event.message.senderId !== user?.id) {
      setUserTyping(
        conversationId,
        { userId: event.message.senderId, userName: '' },
        false,
      );
    }
  });

  // Clean expired typing users every 2 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      cleanExpiredTyping();
    }, 2000);
    return () => clearInterval(interval);
  }, [cleanExpiredTyping]);

  const sendTyping = useCallback(
    (isTyping: boolean) => {
      if (!user || !conversationId || 'new' === conversationId) return;

      const now = Date.now();
      const shouldEmit =
        isTyping !== isTypingRef.current ||
        (isTyping && now - lastSentAtRef.current >= 1500);

      if (shouldEmit) {
        isTypingRef.current = isTyping;
        lastSentAtRef.current = now;
        socketClient.send('/app/chat.typing', {
          conversationId,
          userId: user.id,
          userName: user.name,
          userAvatar: user.avatarUrl,
          isTyping,
        });
      }

      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }

      if (isTyping) {
        timeoutRef.current = window.setTimeout(() => {
          isTypingRef.current = false;
          socketClient.send('/app/chat.typing', {
            conversationId,
            userId: user.id,
            userName: user.name,
            userAvatar: user.avatarUrl,
            isTyping: false,
          });
        }, 3000);
      }
    },
    [conversationId, user],
  );

  const typingUsers = (typingMap[conversationId] ?? []).filter(
    (u) => u.userId !== user?.id,
  );

  return {
    typingUsers,
    sendTyping,
  };
}

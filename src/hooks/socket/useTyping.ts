import { useEffect, useRef, useCallback } from 'react';
import { socketClient } from '../../services/socket/SocketClient';
import { useAuthStore } from '../../stores/authStore';
import { useTypingStore } from '../../stores/typingStore';
import { useSocketEvent } from './useSocketEvent';
import type { TypingEvent } from '../../types/socket.types';

export function useTyping(conversationId: string) {
  const user = useAuthStore((s) => s.user);
  const typingMap = useTypingStore((s) => s.typingMap);
  const setUserTyping = useTypingStore((s) => s.setUserTyping);
  const cleanExpiredTyping = useTypingStore((s) => s.cleanExpiredTyping);

  const timeoutRef = useRef<number | null>(null);
  const isTypingRef = useRef(false);

  // Subscribe to TYPING events from socket
  useSocketEvent<TypingEvent>('TYPING', (event) => {
    if (event.conversationId === conversationId && event.userId !== user?.id) {
      setUserTyping(
        event.conversationId,
        { userId: event.userId, userName: event.userName },
        event.isTyping,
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
      if (!user || !conversationId) return;

      if (isTyping !== isTypingRef.current) {
        isTypingRef.current = isTyping;
        socketClient.send('/app/chat.typing', {
          conversationId,
          userId: user.id,
          userName: user.name,
          isTyping,
        });
      }

      if (isTyping) {
        if (timeoutRef.current) clearTimeout(timeoutRef.current);
        timeoutRef.current = window.setTimeout(() => {
          sendTyping(false);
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

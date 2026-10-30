import { useEffect, useCallback } from 'react';
import { socketClient } from '../../services/socket/SocketClient';
import { useAuthStore } from '../../stores/authStore';
import { usePresenceStore } from '../../stores/presenceStore';
import { useSocketEvent } from './useSocketEvent';
import type { PresenceChangedEvent } from '../../types/socket.types';
import type { UserStatus } from '../../types/user.types';

export function usePresence() {
  const user = useAuthStore((s) => s.user);
  const presences = usePresenceStore((s) => s.presences);
  const updatePresence = usePresenceStore((s) => s.updatePresence);
  const getUserStatus = usePresenceStore((s) => s.getUserStatus);

  // Subscribe to PRESENCE_CHANGED
  useSocketEvent<PresenceChangedEvent>('PRESENCE_CHANGED', (event) => {
    updatePresence({
      userId: event.userId,
      status: event.status,
      lastActiveAt: event.lastActiveAt,
    });
  });

  const sendPresence = useCallback(
    (status: UserStatus) => {
      if (!user) return;
      socketClient.send('/app/presence.update', {
        userId: user.id,
        status,
        lastActiveAt: new Date().toISOString(),
      });
    },
    [user],
  );

  // Set user online when active, away when blur/hidden
  useEffect(() => {
    if (!user) return;

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        sendPresence('away');
      } else {
        sendPresence('online');
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    sendPresence('online');

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      sendPresence('offline');
    };
  }, [user, sendPresence]);

  return {
    presences,
    getUserStatus,
    sendPresence,
  };
}

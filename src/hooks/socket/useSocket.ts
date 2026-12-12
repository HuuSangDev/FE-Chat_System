import { useEffect } from 'react';
import { socketClient } from '../../services/socket/SocketClient';
import { useAuthStore } from '../../stores/authStore';
import { useSocketStore } from '../../stores/socketStore';

export function useSocket() {
  const accessToken = useAuthStore((s) => s.accessToken);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const setAccessToken = useAuthStore((s) => s.setAccessToken);
  const status = useSocketStore((s) => s.status);
  const setStatus = useSocketStore((s) => s.setStatus);

  useEffect(() => {
    const unsubStatus = socketClient.onStatusChange((newStatus) => {
      setStatus(newStatus);
    });

    const handleTokenRefreshed = (event: Event) => {
      const customEvent = event as CustomEvent<string>;
      if (customEvent.detail) {
        setAccessToken(customEvent.detail);
        socketClient.connect(customEvent.detail);
      }
    };

    window.addEventListener('auth:token-refreshed', handleTokenRefreshed);

    if (isAuthenticated && accessToken) {
      socketClient.connect(accessToken);
    } else {
      socketClient.disconnect();
    }

    return () => {
      unsubStatus();
      window.removeEventListener('auth:token-refreshed', handleTokenRefreshed);
    };
  }, [isAuthenticated, accessToken, setAccessToken, setStatus]);

  return {
    status,
    isConnected: status === 'connected',
    client: socketClient,
  };
}

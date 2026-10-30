import { useEffect } from 'react';
import { socketClient } from '../../services/socket/SocketClient';
import { useAuthStore } from '../../stores/authStore';
import { useSocketStore } from '../../stores/socketStore';

export function useSocket() {
  const accessToken = useAuthStore((s) => s.accessToken);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const status = useSocketStore((s) => s.status);
  const setStatus = useSocketStore((s) => s.setStatus);

  useEffect(() => {
    const unsubStatus = socketClient.onStatusChange((newStatus) => {
      setStatus(newStatus);
    });

    if (isAuthenticated && accessToken) {
      socketClient.connect(accessToken);
    } else {
      socketClient.disconnect();
    }

    return () => {
      unsubStatus();
    };
  }, [isAuthenticated, accessToken, setStatus]);

  return {
    status,
    isConnected: status === 'connected',
    client: socketClient,
  };
}

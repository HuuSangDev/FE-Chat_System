import { useEffect, useRef } from 'react';
import { socketClient } from '../../services/socket/SocketClient';
import type { SocketEvent, SocketEventType } from '../../types/socket.types';

export function useSocketEvent<T extends SocketEvent>(
  type: SocketEventType,
  handler: (event: T) => void,
): void {
  const handlerRef = useRef(handler);
  handlerRef.current = handler;

  useEffect(() => {
    const unsub = socketClient.subscribe<T>(type, (event) => {
      handlerRef.current(event);
    });

    return () => {
      unsub();
    };
  }, [type]);
}

import type { SocketEvent, SocketEventType } from '../../types/socket.types';

export type SocketConnectionStatus = 'connected' | 'connecting' | 'disconnected' | 'reconnecting' | 'error';

export type SocketEventHandler<T extends SocketEvent = SocketEvent> = (event: T) => void;

export interface ISocketClient {
  connect(token: string): void;
  disconnect(): void;
  subscribe<T extends SocketEvent>(type: SocketEventType, handler: SocketEventHandler<T>): () => void;
  send(destination: string, body: unknown): void;
  getStatus(): SocketConnectionStatus;
}

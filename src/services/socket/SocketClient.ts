import { StompAdapter } from './StompAdapter';
import type { ISocketClient, SocketConnectionStatus, SocketEventHandler } from './socket.types';
import type { SocketEvent, SocketEventType } from '../../types/socket.types';
import { useSocketStore } from '../../stores/socketStore';
import { tokenStorage } from '../storage/tokenStorage';

class SocketClientService implements ISocketClient {
  private adapter: StompAdapter;
  private status: SocketConnectionStatus = 'disconnected';
  private token: string | null = null;
  private offlineQueue: Array<{ destination: string; body: unknown }> = [];
  private listeners = new Map<SocketEventType, Set<SocketEventHandler<SocketEvent>>>();
  private statusListeners = new Set<(status: SocketConnectionStatus) => void>();

  constructor() {
    this.adapter = new StompAdapter();
  }

  connect(token?: string): void {
    const activeToken = token || this.token || tokenStorage.getAccessToken();
    if (!activeToken) {
      console.warn('[SocketClient] Cannot connect: missing access token');
      return;
    }

    // 1. Chống lặp kết nối: Nếu đã kết nối với cùng 1 token thì bỏ qua
    if (this.status === 'connected' && this.token === activeToken && this.adapter.isConnected()) {
      return;
    }

    // 2. Chống lặp khi đang trong tiến trình handshake kết nối
    if (this.status === 'connecting' && this.token === activeToken) {
      return;
    }

    this.token = activeToken;
    this.setStatus('connecting');

    this.adapter.init(
      activeToken,
      () => {
        this.setStatus('connected');
        this.flushOfflineQueue();
      },
      () => {
        // Chỉ chuyển trạng thái khi không phải disconnect chủ động
        if (this.status !== 'disconnected') {
          this.setStatus('reconnecting');
        }
      },
      (error) => {
        console.error('[SocketClient] STOMP transport error:', error);
      },
      (event: SocketEvent) => {
        this.dispatch(event);
      },
    );
  }

  disconnect(): void {
    this.setStatus('disconnected');
    this.token = null;
    this.adapter.disconnect();
  }

  subscribe<T extends SocketEvent>(type: SocketEventType, handler: SocketEventHandler<T>): () => void {
    if (!this.listeners.has(type)) {
      this.listeners.set(type, new Set());
    }
    const handlers = this.listeners.get(type)!;
    handlers.add(handler as unknown as SocketEventHandler<SocketEvent>);

    return () => {
      handlers.delete(handler as unknown as SocketEventHandler<SocketEvent>);
      if (handlers.size === 0) {
        this.listeners.delete(type);
      }
    };
  }

  subscribeConversation(conversationId: string): () => void {
    return this.adapter.subscribeConversation(conversationId, (event) => {
      this.dispatch(event);
    });
  }

  send(destination: string, body: unknown): void {
    if (this.status === 'connected') {
      const sent = this.adapter.send(destination, body);
      if (!sent) {
        this.offlineQueue.push({ destination, body });
      }
    } else {
      // Queue offline messages
      this.offlineQueue.push({ destination, body });
    }
  }

  private flushOfflineQueue(): void {
    while (this.offlineQueue.length > 0 && this.adapter.isConnected()) {
      const item = this.offlineQueue.shift();
      if (item) {
        this.adapter.send(item.destination, item.body);
      }
    }
  }

  private dispatch(event: SocketEvent): void {
    const handlers = this.listeners.get(event.type);
    if (handlers) {
      handlers.forEach((handler) => {
        try {
          handler(event);
        } catch (e) {
          console.error(`[SocketClient] Error in socket listener for ${event.type}:`, e);
        }
      });
    }
  }

  onStatusChange(listener: (status: SocketConnectionStatus) => void): () => void {
    this.statusListeners.add(listener);
    listener(this.status);
    return () => {
      this.statusListeners.delete(listener);
    };
  }

  private setStatus(status: SocketConnectionStatus): void {
    this.status = status;
    this.statusListeners.forEach((listener) => listener(status));
    useSocketStore.getState().setStatus(status);
  }

  getStatus(): SocketConnectionStatus {
    return this.status;
  }
}

export const socketClient = new SocketClientService();

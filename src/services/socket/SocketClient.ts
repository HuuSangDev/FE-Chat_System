import { StompAdapter } from './StompAdapter';
import type { ISocketClient, SocketConnectionStatus, SocketEventHandler } from './socket.types';
import type { SocketEvent, SocketEventType } from '../../types/socket.types';
import { CHAT_CONFIG } from '../../lib/constants';

class SocketClientService implements ISocketClient {
  private adapter: StompAdapter;
  private status: SocketConnectionStatus = 'disconnected';
  private token: string | null = null;
  private reconnectAttempts = 0;
  private reconnectTimer: number | null = null;
  private offlineQueue: Array<{ destination: string; body: unknown }> = [];
  private listeners = new Map<SocketEventType, Set<SocketEventHandler<SocketEvent>>>();
  private statusListeners = new Set<(status: SocketConnectionStatus) => void>();

  constructor() {
    this.adapter = new StompAdapter();
  }

  connect(token: string): void {
    if (!token) return;
    this.token = token;
    this.setStatus('connecting');

    this.adapter.init(
      token,
      () => {
        this.setStatus('connected');
        this.reconnectAttempts = 0;
        this.flushOfflineQueue();
      },
      () => {
        if (this.status !== 'disconnected') {
          this.handleReconnect();
        }
      },
      (_error) => {
        this.handleReconnect();
      },
      (event: SocketEvent) => {
        this.dispatch(event);
      },
    );
  }

  private handleReconnect(): void {
    if (this.reconnectAttempts >= CHAT_CONFIG.MAX_RECONNECT_ATTEMPTS) {
      this.setStatus('error');
      return;
    }

    this.setStatus('reconnecting');
    this.reconnectAttempts++;

    // Exponential Backoff with Jitter: base * 2^attempts + random jitter
    const exponential = Math.min(
      CHAT_CONFIG.RECONNECT_BASE_DELAY_MS * Math.pow(1.5, this.reconnectAttempts),
      CHAT_CONFIG.RECONNECT_MAX_DELAY_MS,
    );
    const jitter = Math.random() * 500;
    const delay = exponential + jitter;

    if (this.reconnectTimer) {
      window.clearTimeout(this.reconnectTimer);
    }

    this.reconnectTimer = window.setTimeout(() => {
      if (this.token) {
        this.connect(this.token);
      }
    }, delay);
  }

  disconnect(): void {
    if (this.reconnectTimer) {
      window.clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    this.adapter.disconnect();
    this.setStatus('disconnected');
    this.token = null;
    this.reconnectAttempts = 0;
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
          console.error(`Error in socket listener for ${event.type}:`, e);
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
  }

  getStatus(): SocketConnectionStatus {
    return this.status;
  }
}

export const socketClient = new SocketClientService();

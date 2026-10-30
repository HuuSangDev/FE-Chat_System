import { Client, type IMessage, type StompSubscription } from '@stomp/stompjs';
import { ENV } from '../../lib/constants';
import type { SocketEvent } from '../../types/socket.types';

export class StompAdapter {
  private client: Client | null = null;
  private subscriptions = new Map<string, StompSubscription>();

  init(
    token: string,
    onConnect: () => void,
    onDisconnect: () => void,
    onError: (err: unknown) => void,
    onMessageReceived: (event: SocketEvent) => void,
  ): void {
    if (this.client?.active) {
      this.client.deactivate();
    }

    this.client = new Client({
      brokerURL: ENV.WS_URL,
      connectHeaders: {
        Authorization: `Bearer ${token}`,
      },
      heartbeatIncoming: 20000,
      heartbeatOutgoing: 20000,
      reconnectDelay: 0, // Managed manually by SocketClient with backoff + jitter
      onConnect: () => {
        onConnect();
        this.subscribeTopics(onMessageReceived);
      },
      onDisconnect: () => {
        onDisconnect();
      },
      onStompError: (frame) => {
        onError(frame);
      },
      onWebSocketError: (event) => {
        onError(event);
      },
    });

    this.client.activate();
  }

  private subscribeTopics(onMessageReceived: (event: SocketEvent) => void): void {
    if (!this.client || !this.client.connected) return;

    // Direct user notifications & private messages
    const userSub = this.client.subscribe('/user/queue/messages', (msg: IMessage) => {
      try {
        const payload = JSON.parse(msg.body) as SocketEvent;
        onMessageReceived(payload);
      } catch (e) {
        console.error('Failed to parse socket message:', e);
      }
    });
    this.subscriptions.set('/user/queue/messages', userSub);

    // Global events (e.g. presence, broadcasts)
    const publicSub = this.client.subscribe('/topic/public', (msg: IMessage) => {
      try {
        const payload = JSON.parse(msg.body) as SocketEvent;
        onMessageReceived(payload);
      } catch (e) {
        console.error('Failed to parse socket public message:', e);
      }
    });
    this.subscriptions.set('/topic/public', publicSub);
  }

  subscribeConversation(conversationId: string, onMessageReceived: (event: SocketEvent) => void): () => void {
    const topic = `/topic/conversations.${conversationId}`;
    if (!this.client || !this.client.connected) {
      return () => {};
    }

    if (this.subscriptions.has(topic)) {
      return () => {
        this.subscriptions.get(topic)?.unsubscribe();
        this.subscriptions.delete(topic);
      };
    }

    const sub = this.client.subscribe(topic, (msg: IMessage) => {
      try {
        const payload = JSON.parse(msg.body) as SocketEvent;
        onMessageReceived(payload);
      } catch (e) {
        console.error(`Failed to parse message from topic ${topic}:`, e);
      }
    });

    this.subscriptions.set(topic, sub);

    return () => {
      sub.unsubscribe();
      this.subscriptions.delete(topic);
    };
  }

  send(destination: string, body: unknown): boolean {
    if (!this.client || !this.client.connected) {
      return false;
    }
    this.client.publish({
      destination,
      body: JSON.stringify(body),
    });
    return true;
  }

  disconnect(): void {
    this.subscriptions.forEach((sub) => sub.unsubscribe());
    this.subscriptions.clear();
    if (this.client) {
      void this.client.deactivate();
      this.client = null;
    }
  }

  isConnected(): boolean {
    return !!this.client?.connected;
  }
}

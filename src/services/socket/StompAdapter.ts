import { Client, type IMessage, type StompSubscription } from '@stomp/stompjs';
import { ENV } from '../../lib/constants';
import type { SocketEvent } from '../../types/socket.types';
import type { MessageResponse } from '../../types/message.types';
import { mapMessageResponseToMessage } from '../../types/message.types';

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
    if (!token) {
      console.warn('[StompAdapter] Missing access token for WebSocket connection');
      return;
    }

    const previousClient = this.client;
    this.client = null;

    if (previousClient?.active) {
      try {
        void previousClient.deactivate();
      } catch (e) {
        console.warn('[StompAdapter] Error deactivating existing client:', e);
      }
    }

    const nextClient = new Client({
      brokerURL: ENV.WS_URL,
      connectHeaders: {
        Authorization: `Bearer ${token}`,
      },
      heartbeatIncoming: 20000,
      heartbeatOutgoing: 20000,
      reconnectDelay: 3000, // Để @stomp/stompjs tự động reconnect sau 3 giây khi mất mạng
      debug: (msg) => {
        if (import.meta.env.DEV) {
          console.debug('[STOMP]', msg);
        }
      },
      onConnect: () => {
        if (this.client !== nextClient) {
          return;
        }
        console.log('[STOMP] Connected to WebSocket broker successfully');
        onConnect();
        this.subscribeTopics(onMessageReceived);
      },
      onDisconnect: () => {
        if (this.client !== nextClient) {
          return;
        }
        console.warn('[STOMP] Disconnected from WebSocket broker');
        onDisconnect();
      },
      onStompError: (frame) => {
        if (this.client !== nextClient) {
          return;
        }
        console.error('[STOMP] Broker error:', frame.headers['message'], frame.body);
        onError(frame);
      },
      onWebSocketError: (event) => {
        if (this.client !== nextClient) {
          return;
        }
        console.error('[STOMP] WebSocket transport error:', event);
        onError(event);
      },
      onWebSocketClose: (event) => {
        if (this.client !== nextClient) {
          return;
        }
        console.warn('[STOMP] WebSocket transport closed:', event.code, event.reason);
      },
    });

    this.client = nextClient;
    nextClient.activate();
  }

  private subscribeTopics(onMessageReceived: (event: SocketEvent) => void): void {
    if (!this.client || !this.client.connected) return;

    // Hủy các subscription cũ nếu có
    this.subscriptions.forEach((sub) => {
      try {
        sub.unsubscribe();
      } catch {}
    });
    this.subscriptions.clear();

    // 1. Direct user queue for messages (Backend: /user/{userId}/queue/messages)
    const userMsgSub = this.client.subscribe('/user/queue/messages', (msg: IMessage) => {
      try {
        const payload = JSON.parse(msg.body) as unknown;
        if (!payload || typeof payload !== 'object') return;

        // Check if raw Spring Boot MessageResponse
        if ('id' in payload && 'conversationId' in payload && !('type' in payload && typeof (payload as Record<string, unknown>).type === 'string' && ((payload as Record<string, unknown>).type as string).includes('_'))) {
          const rawMsg = payload as MessageResponse;
          const mappedMessage = mapMessageResponseToMessage(rawMsg);

          if (rawMsg.deleted) {
            onMessageReceived({
              type: 'MESSAGE_RECALLED',
              conversationId: rawMsg.conversationId,
              messageId: rawMsg.id,
              timestamp: rawMsg.updatedAt || new Date().toISOString(),
            });
          } else if (rawMsg.edited) {
            onMessageReceived({
              type: 'MESSAGE_EDITED',
              conversationId: rawMsg.conversationId,
              messageId: rawMsg.id,
              content: rawMsg.content,
              updatedAt: rawMsg.updatedAt || new Date().toISOString(),
              timestamp: rawMsg.updatedAt || new Date().toISOString(),
            });
          } else {
            onMessageReceived({
              type: 'MESSAGE_NEW',
              conversationId: rawMsg.conversationId,
              message: mappedMessage,
              timestamp: rawMsg.createdAt || new Date().toISOString(),
            });
          }
        } else if ('type' in payload) {
          // Standard SocketEvent structure
          onMessageReceived(payload as SocketEvent);
        }
      } catch (e) {
        console.error('[StompAdapter] Failed to parse socket message:', e);
      }
    });
    this.subscriptions.set('/user/queue/messages', userMsgSub);

    // 2. Direct user queue for conversation updates/disband (Backend: /user/{userId}/queue/conversations)
    const userConvSub = this.client.subscribe('/user/queue/conversations', (msg: IMessage) => {
      try {
        const payload = JSON.parse(msg.body) as Record<string, unknown>;
        if (!payload) return;

        if (payload.event === 'member.added' || payload.type === 'MEMBER_ADDED') {
          onMessageReceived({
            ...(payload as object),
            type: 'MEMBER_ADDED',
            timestamp: (payload.timestamp as string) || new Date().toISOString(),
          } as SocketEvent);
        } else if (payload.event === 'member.removed' || payload.type === 'MEMBER_REMOVED') {
          onMessageReceived({
            ...(payload as object),
            type: 'MEMBER_REMOVED',
            timestamp: (payload.timestamp as string) || new Date().toISOString(),
          } as SocketEvent);
        } else if (payload.event === 'member.updated' || payload.type === 'MEMBER_UPDATED') {
          onMessageReceived({
            ...(payload as object),
            type: 'MEMBER_UPDATED',
            timestamp: (payload.timestamp as string) || new Date().toISOString(),
          } as SocketEvent);
        } else if (payload.event === 'message.read' || payload.type === 'MESSAGE_READ') {
          onMessageReceived({
            ...(payload as object),
            type: 'MESSAGE_READ',
            timestamp: (payload.timestamp as string) || new Date().toISOString(),
          } as SocketEvent);
        } else if (payload.action === 'DISBANDED') {
          onMessageReceived({
            type: 'CONVERSATION_DISBANDED',
            conversationId: (payload.conversationId as string) || '',
            payload: payload as unknown as import('../../types/conversation.types').DeleteConversationResponse,
            timestamp: new Date().toISOString(),
          });
        } else if (payload.id) {
          onMessageReceived({
            type: 'CONVERSATION_UPDATED',
            conversationId: (payload.id as string) || '',
            detail: payload as unknown as import('../../types/conversation.types').ConversationDetailResponse,
            timestamp: new Date().toISOString(),
          });
        } else if (payload.type) {
          onMessageReceived(payload as unknown as SocketEvent);
        }
      } catch (e) {
        console.error('[StompAdapter] Failed to parse conversation event:', e);
      }
    });
    this.subscriptions.set('/user/queue/conversations', userConvSub);
  }

  /**
   * Note: Backend disables direct /topic/conversations.{id} subscriptions to prevent IDOR leaks.
   * All conversation messages are routed securely to /user/queue/messages.
   */
  subscribeConversation(_conversationId: string, _onMessageReceived: (event: SocketEvent) => void): () => void {
    return () => {};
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
    const existingClient = this.client;
    this.client = null;
    this.subscriptions.forEach((sub) => {
      try {
        sub.unsubscribe();
      } catch {}
    });
    this.subscriptions.clear();
    if (existingClient) {
      void existingClient.deactivate();
    }
  }

  isConnected(): boolean {
    return !!this.client?.connected;
  }
}

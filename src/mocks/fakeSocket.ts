import { socketClient } from '../services/socket/SocketClient';
import type { Message } from '../types/message.types';

export function startFakeSocketSimulation() {
  // Simulate an incoming response message 4 seconds after sending
  let timer: number | null = null;

  window.addEventListener('message:sent', ((e: CustomEvent<{ message: Message }>) => {
    if (timer) clearTimeout(timer);

    timer = window.setTimeout(() => {
      const incomingMessage: Message = {
        id: `msg-fake-${Date.now()}`,
        clientMsgId: `cmsg-fake-${Date.now()}`,
        conversationId: e.detail.message.conversationId,
        senderId: 'user-sarah',
        senderName: 'Sarah Jenkins',
        senderAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80',
        type: 'text',
        content: `Mình đã nhận được: "${e.detail.message.content}". Tin nhắn socket phản hồi tự động hoạt động rất tốt!`,
        status: 'read',
        createdAt: new Date().toISOString(),
      };

      // Dispatch directly via socket client listeners
      const internalDispatcher = (socketClient as unknown as { dispatch: (ev: unknown) => void }).dispatch;
      if (typeof internalDispatcher === 'function') {
        internalDispatcher({
          type: 'MESSAGE_NEW',
          conversationId: e.detail.message.conversationId,
          message: incomingMessage,
          timestamp: new Date().toISOString(),
        });
      }
    }, 2000);
  }) as EventListener);
}

import { http, HttpResponse } from 'msw';
import { ENV } from '../../lib/constants';
import type { ApiResponse, CursorPaginatedResponse } from '../../types/api.types';
import type { Message, SendMessagePayload, MessageTranslation } from '../../types/message.types';

export const mockMessages: Record<string, Message[]> = {
  'conv-1': [
    {
      id: 'msg-1',
      clientMsgId: 'cmsg-1',
      conversationId: 'conv-1',
      senderId: 'user-sarah',
      senderName: 'Sarah Jenkins',
      senderAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80',
      type: 'text',
      content: 'Chào bạn! Chào mừng bạn đến với ChatSystem frontend demo.',
      status: 'read',
      createdAt: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
    },
    {
      id: 'msg-2',
      clientMsgId: 'cmsg-2',
      conversationId: 'conv-1',
      senderId: 'user-me',
      senderName: 'Admin Developer',
      type: 'text',
      content: 'Chào Sarah! Hệ thống được dựng bằng React 19, TypeScript strict và Tailwind v4.',
      status: 'read',
      createdAt: new Date(Date.now() - 1000 * 60 * 25).toISOString(),
    },
    {
      id: 'msg-3',
      clientMsgId: 'cmsg-3',
      conversationId: 'conv-1',
      senderId: 'user-sarah',
      senderName: 'Sarah Jenkins',
      senderAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80',
      type: 'document',
      content: 'Đây là tài liệu đặc tả API và WebSocket STOMP.',
      status: 'read',
      attachments: [
        {
          id: 'att-1',
          fileName: 'ChatSystem_Architecture_v1.0.pdf',
          fileSize: 2450000,
          mimeType: 'application/pdf',
          url: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
        },
      ],
      reactions: [{ emoji: '👍', count: 2, userIds: ['user-me', 'user-sarah'], reactedByMe: true }],
      threadCount: 2,
      createdAt: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
    },
    {
      id: 'msg-4',
      clientMsgId: 'cmsg-4',
      conversationId: 'conv-1',
      senderId: 'user-sarah',
      senderName: 'Sarah Jenkins',
      senderAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80',
      type: 'text',
      content: 'Hello, can you check this message translation feature?',
      status: 'read',
      createdAt: new Date(Date.now() - 1000 * 60 * 5).toISOString(),
    },
  ],
};

export const messageHandlers = [
  http.get(`${ENV.API_URL}/conversations/:id/messages`, ({ params }) => {
    const convId = params.id as string;
    const items = mockMessages[convId] ?? [];

    const response: ApiResponse<CursorPaginatedResponse<Message>> = {
      success: true,
      data: {
        items,
        nextCursor: null,
        hasMore: false,
        total: items.length,
      },
      timestamp: new Date().toISOString(),
    };
    return HttpResponse.json(response);
  }),

  http.post(`${ENV.API_URL}/conversations/:id/messages`, async ({ request, params }) => {
    const convId = params.id as string;
    const body = (await request.json()) as SendMessagePayload;

    const serverMessage: Message = {
      id: `msg-${Date.now()}`,
      clientMsgId: body.clientMsgId,
      conversationId: convId,
      senderId: 'user-me',
      senderName: 'Admin Developer',
      type: body.type ?? 'text',
      content: body.content,
      status: 'sent',
      createdAt: new Date().toISOString(),
      attachments: body.attachments?.map((a, i) => ({ ...a, id: `att-${Date.now()}-${i}` })),
    };

    if (!mockMessages[convId]) {
      mockMessages[convId] = [];
    }
    mockMessages[convId]!.push(serverMessage);

    return HttpResponse.json<ApiResponse<Message>>({
      success: true,
      data: serverMessage,
      timestamp: new Date().toISOString(),
    });
  }),

  http.put(`${ENV.API_URL}/conversations/:convId/messages/:msgId`, async ({ request, params }) => {
    const { convId, msgId } = params as { convId: string; msgId: string };
    const body = (await request.json()) as { content: string };

    const msgList = mockMessages[convId] ?? [];
    const target = msgList.find((m) => m.id === msgId);

    if (target) {
      target.content = body.content;
      target.isEdited = true;
      target.updatedAt = new Date().toISOString();
    }

    return HttpResponse.json<ApiResponse<Message>>({
      success: true,
      data: target || ({} as Message),
      timestamp: new Date().toISOString(),
    });
  }),

  http.delete(`${ENV.API_URL}/conversations/:convId/messages/:msgId`, ({ params }) => {
    const { convId, msgId } = params as { convId: string; msgId: string };
    if (mockMessages[convId]) {
      mockMessages[convId] = mockMessages[convId]!.filter((m) => m.id !== msgId);
    }
    return HttpResponse.json({ success: true });
  }),

  http.post(`${ENV.API_URL}/conversations/:convId/messages/:msgId/reactions`, async ({ request, params }) => {
    const { convId, msgId } = params as { convId: string; msgId: string };
    const body = (await request.json()) as { emoji: string };

    const msg = (mockMessages[convId] ?? []).find((m) => m.id === msgId);
    if (msg) {
      if (!msg.reactions) msg.reactions = [];
      const existing = msg.reactions.find((r) => r.emoji === body.emoji);
      if (existing) {
        if (existing.reactedByMe) {
          existing.count--;
          existing.reactedByMe = false;
        } else {
          existing.count++;
          existing.reactedByMe = true;
        }
      } else {
        msg.reactions.push({ emoji: body.emoji, count: 1, userIds: ['user-me'], reactedByMe: true });
      }
    }

    return HttpResponse.json<ApiResponse<Message>>({
      success: true,
      data: msg || ({} as Message),
      timestamp: new Date().toISOString(),
    });
  }),

  http.post(`${ENV.API_URL}/conversations/:convId/messages/:msgId/translate`, async ({ request }) => {
    const body = (await request.json()) as { targetLang: string };

    const translation: MessageTranslation = {
      originalText: 'Hello, can you check this message translation feature?',
      translatedText: 'Xin chào, bạn có thể kiểm tra tính năng dịch tin nhắn này được không?',
      targetLang: body.targetLang,
      isTranslated: true,
    };

    return HttpResponse.json<ApiResponse<MessageTranslation>>({
      success: true,
      data: translation,
      timestamp: new Date().toISOString(),
    });
  }),

  http.get(`${ENV.API_URL}/messages/:msgId/thread`, ({ params }) => {
    const msgId = params.msgId as string;
    const threadReplies: Message[] = [
      {
        id: msgId,
        clientMsgId: 'cmsg-orig',
        conversationId: 'conv-1',
        senderId: 'user-sarah',
        senderName: 'Sarah Jenkins',
        type: 'text',
        content: 'Tài liệu kiến trúc hệ thống ChatSystem.',
        status: 'read',
        createdAt: new Date().toISOString(),
      },
      {
        id: 'reply-1',
        clientMsgId: 'cmsg-rep-1',
        conversationId: 'conv-1',
        parentMessageId: msgId,
        senderId: 'user-me',
        senderName: 'Admin Developer',
        type: 'text',
        content: 'Đã nhận được file, mình đang xem xét cấu trúc nhé.',
        status: 'read',
        createdAt: new Date().toISOString(),
      },
    ];

    return HttpResponse.json<ApiResponse<Message[]>>({
      success: true,
      data: threadReplies,
      timestamp: new Date().toISOString(),
    });
  }),
];

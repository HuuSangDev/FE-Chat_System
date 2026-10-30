import { http, HttpResponse } from 'msw';
import { ENV } from '../../lib/constants';
import type { ApiResponse } from '../../types/api.types';
import type { Conversation, CreateGroupPayload } from '../../types/conversation.types';

export const mockConversations: Conversation[] = [
  {
    id: 'conv-1',
    type: 'direct',
    title: 'Sarah Jenkins',
    avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80',
    isOnline: true,
    participants: [
      {
        userId: 'user-sarah',
        name: 'Sarah Jenkins',
        avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80',
        status: 'online',
        role: 'member',
      },
    ],
    lastMessage: {
      id: 'msg-101',
      senderId: 'user-sarah',
      senderName: 'Sarah',
      content: 'Chào bạn, dự án ChatSystem đã sẵn sàng review chưa?',
      type: 'text',
      createdAt: new Date(Date.now() - 1000 * 60 * 5).toISOString(),
      status: 'read',
    },
    unreadCount: 2,
    unreadMentionsCount: 0,
    isPinned: true,
    updatedAt: new Date(Date.now() - 1000 * 60 * 5).toISOString(),
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 7).toISOString(),
  },
  {
    id: 'conv-2',
    type: 'group',
    title: 'Frontend Architecture Core',
    avatarUrl: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=150&q=80',
    description: 'Nhóm thảo luận kiến trúc React 19 & Tailwind v4',
    participants: [
      { userId: 'user-me', name: 'Admin Developer', status: 'online', role: 'owner' },
      { userId: 'user-sarah', name: 'Sarah Jenkins', status: 'online', role: 'admin' },
      { userId: 'user-alex', name: 'Alex Johnson', status: 'away', role: 'member' },
    ],
    lastMessage: {
      id: 'msg-102',
      senderId: 'user-alex',
      senderName: 'Alex Johnson',
      content: 'Mình vừa upload file tài liệu kiến trúc kỹ thuật.',
      type: 'document',
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
      status: 'delivered',
    },
    unreadCount: 0,
    unreadMentionsCount: 1,
    updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 14).toISOString(),
  },
];

export const conversationHandlers = [
  http.get(`${ENV.API_URL}/conversations`, () => {
    const response: ApiResponse<Conversation[]> = {
      success: true,
      data: mockConversations,
      timestamp: new Date().toISOString(),
    };
    return HttpResponse.json(response);
  }),

  http.get(`${ENV.API_URL}/conversations/:id`, ({ params }) => {
    const conv = mockConversations.find((c) => c.id === params.id) || mockConversations[0]!;
    const response: ApiResponse<Conversation> = {
      success: true,
      data: conv,
      timestamp: new Date().toISOString(),
    };
    return HttpResponse.json(response);
  }),

  http.post(`${ENV.API_URL}/conversations/groups`, async ({ request }) => {
    const body = (await request.json()) as CreateGroupPayload;
    const newGroup: Conversation = {
      id: `conv-group-${Date.now()}`,
      type: 'group',
      title: body.title,
      description: body.description,
      avatarUrl: body.avatarUrl || 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=150&q=80',
      participants: [
        { userId: 'user-me', name: 'Admin Developer', status: 'online', role: 'owner' },
        ...body.memberIds.map((mId) => ({
          userId: mId,
          name: `User ${mId}`,
          status: 'online' as const,
          role: 'member' as const,
        })),
      ],
      unreadCount: 0,
      unreadMentionsCount: 0,
      updatedAt: new Date().toISOString(),
      createdAt: new Date().toISOString(),
    };

    mockConversations.unshift(newGroup);

    return HttpResponse.json<ApiResponse<Conversation>>({
      success: true,
      data: newGroup,
      timestamp: new Date().toISOString(),
    });
  }),

  http.post(`${ENV.API_URL}/conversations/:id/read`, () => {
    return HttpResponse.json({ success: true });
  }),
];

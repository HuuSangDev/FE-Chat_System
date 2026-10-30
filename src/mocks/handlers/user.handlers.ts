import { http, HttpResponse } from 'msw';
import { ENV } from '../../lib/constants';
import type { ApiResponse } from '../../types/api.types';
import type { User, UserProfile } from '../../types/user.types';
import type { Attachment } from '../../types/message.types';
import type { Call } from '../../types/call.types';
import { mockCurrentUser } from './auth.handlers';

export const mockUsers: User[] = [
  mockCurrentUser,
  {
    id: 'user-sarah',
    email: 'sarah@chatsystem.com',
    name: 'Sarah Jenkins',
    avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80',
    status: 'online',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'user-alex',
    email: 'alex@chatsystem.com',
    name: 'Alex Johnson',
    avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80',
    status: 'away',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'user-emma',
    email: 'emma@chatsystem.com',
    name: 'Emma Watson',
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80',
    status: 'offline',
    createdAt: new Date().toISOString(),
  },
];

export const mockCalls: Call[] = [
  {
    id: 'call-1',
    conversationId: 'conv-1',
    type: 'video',
    status: 'completed',
    caller: { userId: 'user-sarah', name: 'Sarah Jenkins' },
    receiver: { userId: 'user-me', name: 'Admin Developer' },
    startedAt: new Date(Date.now() - 1000 * 60 * 60 * 3).toISOString(),
    durationSeconds: 345,
  },
  {
    id: 'call-2',
    conversationId: 'conv-1',
    type: 'audio',
    status: 'missed',
    caller: { userId: 'user-alex', name: 'Alex Johnson' },
    receiver: { userId: 'user-me', name: 'Admin Developer' },
    startedAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
  },
];

export const userHandlers = [
  http.get(`${ENV.API_URL}/users/search`, ({ request }) => {
    const url = new URL(request.url);
    const q = url.searchParams.get('q') || '';
    const filtered = mockUsers.filter(
      (u) => u.name.toLowerCase().includes(q.toLowerCase()) || u.email.toLowerCase().includes(q.toLowerCase()),
    );
    return HttpResponse.json<ApiResponse<User[]>>({
      success: true,
      data: filtered,
      timestamp: new Date().toISOString(),
    });
  }),

  http.put(`${ENV.API_URL}/users/me`, async ({ request }) => {
    const body = (await request.json()) as Partial<UserProfile>;
    const updated: UserProfile = { ...mockCurrentUser, ...body };
    return HttpResponse.json<ApiResponse<UserProfile>>({
      success: true,
      data: updated,
      timestamp: new Date().toISOString(),
    });
  }),

  http.put(`${ENV.API_URL}/users/me/password`, () => {
    return HttpResponse.json({ success: true, message: 'Đổi mật khẩu thành công' });
  }),

  http.post(`${ENV.API_URL}/media/upload`, () => {
    const mockAttachment: Attachment = {
      id: `att-${Date.now()}`,
      fileName: 'uploaded_preview.png',
      fileSize: 1048576,
      mimeType: 'image/png',
      url: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=400&q=80',
    };
    return HttpResponse.json<ApiResponse<Attachment>>({
      success: true,
      data: mockAttachment,
      timestamp: new Date().toISOString(),
    });
  }),

  http.get(`${ENV.API_URL}/calls/history`, () => {
    return HttpResponse.json<ApiResponse<Call[]>>({
      success: true,
      data: mockCalls,
      timestamp: new Date().toISOString(),
    });
  }),
];

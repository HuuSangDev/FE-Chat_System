import { http, HttpResponse } from 'msw';
import { ENV } from '../../lib/constants';
import type { ApiResponse, AuthTokens } from '../../types/api.types';
import type { LoginResponseData } from '../../features/auth/auth.api';
import type { User, UserProfile } from '../../types/user.types';

export const mockCurrentUser: User = {
  id: 'user-me',
  email: 'admin@chatsystem.com',
  name: 'Admin Developer',
  avatarUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80',
  status: 'online',
  bio: 'Senior Frontend Engineer | React 19 & TypeScript',
  phoneNumber: '+84 901 234 567',
  createdAt: new Date().toISOString(),
};

export const authHandlers = [
  http.post(`${ENV.API_URL}/auth/login`, async ({ request }) => {
    const body = (await request.json()) as { email?: string; username?: string; password?: string };
    const emailOrUser = body.email || body.username || '';

    if (emailOrUser === 'error@chatsystem.com') {
      return HttpResponse.json<ApiResponse<null>>(
        {
          success: false,
          message: 'Tài khoản hoặc mật khẩu không chính xác',
          data: null,
          timestamp: new Date().toISOString(),
        },
        { status: 401 },
      );
    }

    const response: ApiResponse<LoginResponseData> = {
      success: true,
      data: {
        tokens: {
          accessToken: 'mock-access-token-jwt-12345',
          refreshToken: 'mock-refresh-token-jwt-67890',
          expiresIn: 900,
        },
        user: {
          ...mockCurrentUser,
          email: emailOrUser || mockCurrentUser.email,
        },
      },
      timestamp: new Date().toISOString(),
    };

    return HttpResponse.json(response);
  }),

  http.post(`${ENV.API_URL}/auth/register`, async ({ request }) => {
    const body = (await request.json()) as { name: string; email: string };
    const response: ApiResponse<User> = {
      success: true,
      data: {
        id: `user-${Date.now()}`,
        name: body.name,
        email: body.email,
        status: 'online',
        createdAt: new Date().toISOString(),
      },
      timestamp: new Date().toISOString(),
    };
    return HttpResponse.json(response);
  }),

  http.post(`${ENV.API_URL}/auth/refresh`, async () => {
    const response: ApiResponse<AuthTokens> = {
      success: true,
      data: {
        accessToken: `refreshed-jwt-token-${Date.now()}`,
        refreshToken: `refreshed-refresh-token-${Date.now()}`,
      },
      timestamp: new Date().toISOString(),
    };
    return HttpResponse.json(response);
  }),

  http.get(`${ENV.API_URL}/users/me`, () => {
    const response: ApiResponse<UserProfile> = {
      success: true,
      data: {
        ...mockCurrentUser,
        themePreference: 'light',
        languagePreference: 'vi',
      },
      timestamp: new Date().toISOString(),
    };
    return HttpResponse.json(response);
  }),

  http.get(`${ENV.API_URL}/users/my-info`, () => {
    const response: ApiResponse<UserProfile> = {
      code: 1000,
      success: true,
      data: {
        ...mockCurrentUser,
        themePreference: 'light',
        languagePreference: 'vi',
      },
      result: {
        ...mockCurrentUser,
        themePreference: 'light',
        languagePreference: 'vi',
      },
      timestamp: new Date().toISOString(),
    };
    return HttpResponse.json(response);
  }),

  http.post(`${ENV.API_URL}/auth/logout`, () => {
    return HttpResponse.json({ success: true, timestamp: new Date().toISOString() });
  }),
];

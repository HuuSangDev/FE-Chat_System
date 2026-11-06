import { axiosClient } from '../../services/http/axiosClient';
import type { ApiResponse, AuthTokens } from '../../types/api.types';
import type {
  AuthenticationResponse,
  IntrospectResponse,
  LoginRequest,
} from '../../types/auth.types';
import { usersApi } from '../users/users.api';
import { mapUserResponseToUser, type User } from '../../types/user.types';
import { tokenStorage } from '../../services/storage/tokenStorage';

export interface LoginResponseData {
  tokens: AuthTokens;
  user: User;
}

export const authApi = {
  login: async (data: LoginRequest): Promise<AuthenticationResponse> => {
    const res = await axiosClient.post<ApiResponse<AuthenticationResponse>>('/auth/login', data);
    return res.data.result || (res.data as unknown as { data: AuthenticationResponse }).data;
  },

  refreshToken: async (refreshToken?: string): Promise<AuthenticationResponse> => {
    const token = refreshToken || tokenStorage.getRefreshToken() || '';
    const res = await axiosClient.post<ApiResponse<AuthenticationResponse>>('/auth/refresh', {
      refreshToken: token,
    });
    return res.data.result || (res.data as unknown as { data: AuthenticationResponse }).data;
  },

  introspect: async (token: string): Promise<IntrospectResponse> => {
    const res = await axiosClient.post<ApiResponse<IntrospectResponse>>('/auth/introspect', { token });
    return res.data.result || (res.data as unknown as { data: IntrospectResponse }).data;
  },

  logout: async (token?: string): Promise<void> => {
    const effectiveToken = token || tokenStorage.getAccessToken() || '';
    try {
      await axiosClient.post<ApiResponse<void>>('/auth/logout', { token: effectiveToken });
    } catch {
      // Ignored if token already expired or network issue
    }
  },

  /**
   * Helper to fetch authenticated user profile (via /users/my-info)
   */
  getProfile: async (): Promise<User> => {
    const userRes = await usersApi.getMyInfo();
    return mapUserResponseToUser(userRes);
  },
};

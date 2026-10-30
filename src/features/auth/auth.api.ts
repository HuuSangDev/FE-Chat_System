import { axiosClient } from '../../services/http/axiosClient';
import type { ApiResponse, AuthTokens } from '../../types/api.types';
import type { User, UserProfile } from '../../types/user.types';
import type { LoginFormData, RegisterFormData } from '../../schemas/auth.schema';

export interface LoginResponseData {
  tokens: AuthTokens;
  user: User;
}

export const authApi = {
  login: async (data: LoginFormData): Promise<LoginResponseData> => {
    const res = await axiosClient.post<ApiResponse<LoginResponseData>>('/auth/login', data);
    return res.data.data;
  },

  register: async (data: RegisterFormData): Promise<User> => {
    const res = await axiosClient.post<ApiResponse<User>>('/auth/register', data);
    return res.data.data;
  },

  refreshToken: async (refreshToken: string): Promise<AuthTokens> => {
    const res = await axiosClient.post<ApiResponse<AuthTokens>>('/auth/refresh', { refreshToken });
    return res.data.data;
  },

  getProfile: async (): Promise<UserProfile> => {
    const res = await axiosClient.get<ApiResponse<UserProfile>>('/users/me');
    return res.data.data;
  },

  logout: async (): Promise<void> => {
    await axiosClient.post('/auth/logout');
  },
};

import { axiosClient } from '../../services/http/axiosClient';
import type { ApiResponse } from '../../types/api.types';
import type { User, UserProfile } from '../../types/user.types';
import type { UpdateProfileFormData, ChangePasswordFormData } from '../../schemas/profile.schema';

export const usersApi = {
  searchUsers: async (query: string): Promise<User[]> => {
    const res = await axiosClient.get<ApiResponse<User[]>>('/users/search', {
      params: { q: query },
    });
    return res.data.data;
  },

  getUserById: async (userId: string): Promise<User> => {
    const res = await axiosClient.get<ApiResponse<User>>(`/users/${userId}`);
    return res.data.data;
  },

  updateProfile: async (payload: UpdateProfileFormData): Promise<UserProfile> => {
    const res = await axiosClient.put<ApiResponse<UserProfile>>('/users/me', payload);
    return res.data.data;
  },

  changePassword: async (payload: ChangePasswordFormData): Promise<void> => {
    await axiosClient.put('/users/me/password', payload);
  },
};

import { axiosClient } from '../../services/http/axiosClient';
import type { ApiResponse } from '../../types/api.types';
import {
  mapUserResponseToUser,
  type ChangePasswordRequest,
  type User,
  type UserCreationRequest,
  type UserResponse,
  type UserUpdateRequest,
} from '../../types/user.types';

export const usersApi = {
  register: async (payload: UserCreationRequest): Promise<UserResponse> => {
    const res = await axiosClient.post<ApiResponse<UserResponse>>('/users', payload);
    return res.data.result || (res.data as unknown as { data: UserResponse }).data;
  },

  getMyInfo: async (): Promise<UserResponse> => {
    const res = await axiosClient.get<ApiResponse<UserResponse>>('/users/my-info');
    return res.data.result || (res.data as unknown as { data: UserResponse }).data;
  },

  getUserById: async (userId: string): Promise<UserResponse> => {
    const res = await axiosClient.get<ApiResponse<UserResponse>>(`/users/${userId}`);
    return res.data.result || (res.data as unknown as { data: UserResponse }).data;
  },

  getUserByUsername: async (username: string): Promise<UserResponse> => {
    const res = await axiosClient.get<ApiResponse<UserResponse>>(`/users/username/${username}`);
    return res.data.result || (res.data as unknown as { data: UserResponse }).data;
  },

  getAllUsers: async (): Promise<UserResponse[]> => {
    const res = await axiosClient.get<ApiResponse<UserResponse[]>>('/users');
    return res.data.result || (res.data as unknown as { data: UserResponse[] }).data || [];
  },

  updateUser: async (id: string, payload: UserUpdateRequest): Promise<UserResponse> => {
    const res = await axiosClient.put<ApiResponse<UserResponse>>(`/users/${id}`, payload);
    return res.data.result || (res.data as unknown as { data: UserResponse }).data;
  },

  changePassword: async (payload: ChangePasswordRequest): Promise<void> => {
    await axiosClient.put<ApiResponse<void>>('/users/change-password', payload);
  },

  /**
   * Helper for frontend user search.
   * Searches by username/displayName from the user directory.
   */
  searchUsers: async (query: string): Promise<User[]> => {
    const allUsers = await usersApi.getAllUsers();
    const q = query.trim().toLowerCase();
    if (!q) {
      return allUsers.map(mapUserResponseToUser);
    }
    return allUsers
      .filter((u) => u.username?.toLowerCase().includes(q) || u.displayName?.toLowerCase().includes(q))
      .map(mapUserResponseToUser);
  },

  /**
   * Backward-compatible alias for updating profile.
   */
  updateProfile: async (id: string, payload: UserUpdateRequest): Promise<UserResponse> => {
    return usersApi.updateUser(id, payload);
  },
};

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { usersApi } from './users.api';
import { authApi } from '../auth/auth.api';
import { queryKeys } from '../../lib/queryKeys';
import { useAuthStore } from '../../stores/authStore';
import { mapUserResponseToUser } from '../../types/user.types';
import { normalizeError } from '../../services/http/error';
import type { UpdateProfileFormData, ChangePasswordFormData } from '../../schemas/profile.schema';

export function useProfile() {
  const queryClient = useQueryClient();
  const currentUser = useAuthStore((s) => s.user);
  const setUser = useAuthStore((s) => s.setUser);

  const profileQuery = useQuery({
    queryKey: queryKeys.auth.profile(),
    queryFn: () => authApi.getProfile(),
  });

  const updateProfileMutation = useMutation({
    mutationFn: async (data: UpdateProfileFormData) => {
      const targetId = currentUser?.id || profileQuery.data?.id;
      if (!targetId) {
        throw new Error('User ID is missing');
      }
      const updatedRes = await usersApi.updateUser(targetId, {
        displayName: data.name,
        avatar: data.avatarUrl,
      });
      return mapUserResponseToUser(updatedRes);
    },
    onSuccess: (updated) => {
      setUser(updated);
      void queryClient.invalidateQueries({ queryKey: queryKeys.auth.profile() });
      toast.success('Cập nhật hồ sơ thành công!');
    },
    onError: (err) => {
      const normalized = normalizeError(err);
      toast.error(normalized.message || 'Không thể cập nhật hồ sơ');
    },
  });

  const changePasswordMutation = useMutation({
    mutationFn: (data: ChangePasswordFormData) =>
      usersApi.changePassword({
        oldPassword: data.currentPassword,
        newPassword: data.newPassword,
      }),
    onSuccess: () => {
      toast.success('Đổi mật khẩu thành công!');
    },
    onError: (err) => {
      const normalized = normalizeError(err);
      toast.error(normalized.message || 'Đổi mật khẩu thất bại. Vui lòng kiểm tra lại mật khẩu hiện tại.');
    },
  });

  return {
    profile: profileQuery.data || currentUser,
    isLoading: profileQuery.isLoading,
    updateProfile: updateProfileMutation.mutate,
    isUpdating: updateProfileMutation.isPending,
    changePassword: changePasswordMutation.mutate,
    isChangingPassword: changePasswordMutation.isPending,
  };
}

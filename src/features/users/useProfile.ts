import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { usersApi } from './users.api';
import { authApi } from '../auth/auth.api';
import { queryKeys } from '../../lib/queryKeys';
import { useAuthStore } from '../../stores/authStore';
import type { UpdateProfileFormData, ChangePasswordFormData } from '../../schemas/profile.schema';

export function useProfile() {
  const queryClient = useQueryClient();
  const setUser = useAuthStore((s) => s.setUser);

  const profileQuery = useQuery({
    queryKey: queryKeys.auth.profile(),
    queryFn: () => authApi.getProfile(),
  });

  const updateProfileMutation = useMutation({
    mutationFn: (data: UpdateProfileFormData) => usersApi.updateProfile(data),
    onSuccess: (updated) => {
      setUser(updated);
      void queryClient.invalidateQueries({ queryKey: queryKeys.auth.profile() });
      toast.success('Cập nhật hồ sơ thành công!');
    },
    onError: () => {
      toast.error('Không thể cập nhật hồ sơ');
    },
  });

  const changePasswordMutation = useMutation({
    mutationFn: (data: ChangePasswordFormData) => usersApi.changePassword(data),
    onSuccess: () => {
      toast.success('Đổi mật khẩu thành công!');
    },
    onError: () => {
      toast.error('Đổi mật khẩu thất bại. Vui lòng kiểm tra lại mật khẩu hiện tại.');
    },
  });

  return {
    profile: profileQuery.data,
    isLoading: profileQuery.isLoading,
    updateProfile: updateProfileMutation.mutate,
    isUpdating: updateProfileMutation.isPending,
    changePassword: changePasswordMutation.mutate,
    isChangingPassword: changePasswordMutation.isPending,
  };
}

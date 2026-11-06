import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate, useLocation } from 'react-router-dom';
import { toast } from 'sonner';
import i18next from 'i18next';
import { authApi } from './auth.api';
import { usersApi } from '../users/users.api';
import { useAuthStore } from '../../stores/authStore';
import { tokenStorage } from '../../services/storage/tokenStorage';
import { queryKeys } from '../../lib/queryKeys';
import { normalizeError } from '../../services/http/error';
import { mapUserResponseToUser } from '../../types/user.types';
import type { LoginFormData } from '../../schemas/auth.schema';

export function useLogin() {
  const navigate = useNavigate();
  const location = useLocation();
  const loginAction = useAuthStore((s) => s.login);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: LoginFormData) => {
      // 1. Gọi API login để lấy accessToken và refreshToken (backend hỗ trợ username hoặc email)
      const authRes = await authApi.login({
        username: data.email,
        password: data.password,
      });

      // 2. Lưu token vào storage để request tiếp theo có Bearer header
      tokenStorage.setAccessToken(authRes.accessToken);
      if (authRes.refreshToken) {
        tokenStorage.setRefreshToken(authRes.refreshToken);
      }

      // 3. Gọi my-info để lấy đầy đủ hồ sơ người dùng
      let user;
      try {
        const userRes = await usersApi.getMyInfo();
        user = mapUserResponseToUser(userRes);
      } catch {
        user = {
          id: 'user-me',
          email: data.email,
          name: data.email.split('@')[0] || 'User',
          status: 'online' as const,
          createdAt: new Date().toISOString(),
        };
      }

      return {
        tokens: {
          accessToken: authRes.accessToken,
          refreshToken: authRes.refreshToken,
        },
        user,
      };
    },
    onSuccess: (data) => {
      loginAction(data.tokens, data.user);
      queryClient.setQueryData(queryKeys.auth.profile(), data.user);
      toast.success(i18next.t('auth.loginSuccess', 'Đăng nhập thành công!'));

      const from = (location.state as { from?: { pathname: string } })?.from?.pathname || '/chats';
      navigate(from, { replace: true });
    },
    onError: (err) => {
      const normalized = normalizeError(err);
      toast.error(normalized.message || 'Đăng nhập thất bại');
    },
  });
}

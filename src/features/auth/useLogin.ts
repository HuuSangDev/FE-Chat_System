import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate, useLocation } from 'react-router-dom';
import { toast } from 'sonner';
import i18next from 'i18next';
import { authApi } from './auth.api';
import { useAuthStore } from '../../stores/authStore';
import { queryKeys } from '../../lib/queryKeys';
import { normalizeError } from '../../services/http/error';
import type { LoginFormData } from '../../schemas/auth.schema';

export function useLogin() {
  const navigate = useNavigate();
  const location = useLocation();
  const loginAction = useAuthStore((s) => s.login);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: LoginFormData) => authApi.login(data),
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

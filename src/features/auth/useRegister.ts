import { useMutation } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import i18next from 'i18next';
import { usersApi } from '../users/users.api';
import { normalizeError } from '../../services/http/error';
import type { RegisterFormData } from '../../schemas/auth.schema';

export function useRegister() {
  const navigate = useNavigate();

  return useMutation({
    mutationFn: (data: RegisterFormData) => {
      const emailPrefix = data.email.split('@')[0] || 'user';
      const cleanUsername = emailPrefix.replace(/[^a-zA-Z0-9_]/g, '');
      const username = (cleanUsername.length >= 3 ? cleanUsername : `${cleanUsername}123`).substring(0, 30);

      return usersApi.register({
        username,
        email: data.email,
        password: data.password,
        displayName: data.name,
      });
    },
    onSuccess: () => {
      toast.success(i18next.t('auth.registerSuccess', 'Đăng ký thành công! Vui lòng đăng nhập.'));
      navigate('/login');
    },
    onError: (err) => {
      const normalized = normalizeError(err);
      toast.error(normalized.message || 'Đăng ký tài khoản thất bại');
    },
  });
}

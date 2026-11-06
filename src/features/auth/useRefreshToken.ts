import { useMutation } from '@tanstack/react-query';
import { authApi } from './auth.api';
import { useAuthStore } from '../../stores/authStore';
import { tokenStorage } from '../../services/storage/tokenStorage';

export function useRefreshToken() {
  const setAccessToken = useAuthStore((s) => s.setAccessToken);
  const logout = useAuthStore((s) => s.logout);

  return useMutation({
    mutationFn: (refreshToken?: string) => authApi.refreshToken(refreshToken),
    onSuccess: (authRes) => {
      setAccessToken(authRes.accessToken);
      if (authRes.refreshToken) {
        tokenStorage.setRefreshToken(authRes.refreshToken);
      }
    },
    onError: () => {
      logout();
    },
  });
}

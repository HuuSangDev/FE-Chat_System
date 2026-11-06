import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import { mapUserResponseToUser, type User } from '../types/user.types';
import { tokenStorage } from '../services/storage/tokenStorage';
import { STORAGE_KEYS } from '../lib/constants';
import { authApi } from '../features/auth/auth.api';
import { usersApi } from '../features/users/users.api';
import { socketClient } from '../services/socket/SocketClient';

interface AuthState {
  user: User | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (tokens: { accessToken: string; refreshToken?: string }, user: User) => void;
  logout: () => Promise<void>;
  setUser: (user: User) => void;
  setAccessToken: (token: string | null) => void;
  initAuth: () => Promise<void>;
}

const getStoredUser = (): User | null => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.USER);
    return raw ? (JSON.parse(raw) as User) : null;
  } catch {
    return null;
  }
};

const initialToken = tokenStorage.getAccessToken();
const initialUser = getStoredUser();

export const useAuthStore = create<AuthState>()(
  devtools(
    (set, get) => ({
      user: initialUser,
      accessToken: initialToken,
      isAuthenticated: !!initialToken,
      isLoading: false,

      login: (tokens, user) => {
        tokenStorage.setAccessToken(tokens.accessToken);
        if (tokens.refreshToken) {
          tokenStorage.setRefreshToken(tokens.refreshToken);
        }
        localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
        socketClient.connect(tokens.accessToken);
        set({
          user,
          accessToken: tokens.accessToken,
          isAuthenticated: true,
          isLoading: false,
        });
      },

      logout: async () => {
        socketClient.disconnect();
        const token = get().accessToken || tokenStorage.getAccessToken();
        if (token) {
          await authApi.logout(token);
        }
        tokenStorage.clearTokens();
        localStorage.removeItem(STORAGE_KEYS.USER);
        set({
          user: null,
          accessToken: null,
          isAuthenticated: false,
          isLoading: false,
        });
      },

      setUser: (user) => {
        localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
        set({ user });
      },

      setAccessToken: (accessToken) => {
        tokenStorage.setAccessToken(accessToken);
        set({ accessToken, isAuthenticated: !!accessToken });
      },

      initAuth: async () => {
        const token = tokenStorage.getAccessToken();
        if (!token) {
          set({ isAuthenticated: false, user: null });
          return;
        }

        try {
          set({ isLoading: true });
          const userRes = await usersApi.getMyInfo();
          const user = mapUserResponseToUser(userRes);
          localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
          socketClient.connect(token);
          set({ user, isAuthenticated: true, isLoading: false });
        } catch {
          // If token expired or invalid
          socketClient.disconnect();
          tokenStorage.clearTokens();
          localStorage.removeItem(STORAGE_KEYS.USER);
          set({ user: null, accessToken: null, isAuthenticated: false, isLoading: false });
        }
      },
    }),
    { name: 'AuthStore' },
  ),
);

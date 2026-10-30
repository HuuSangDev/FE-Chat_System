import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import type { User } from '../types/user.types';
import { tokenStorage } from '../services/storage/tokenStorage';
import { STORAGE_KEYS } from '../lib/constants';

interface AuthState {
  user: User | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (tokens: { accessToken: string; refreshToken?: string }, user: User) => void;
  logout: () => void;
  setUser: (user: User) => void;
  setAccessToken: (token: string | null) => void;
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
    (set) => ({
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
        set({
          user,
          accessToken: tokens.accessToken,
          isAuthenticated: true,
          isLoading: false,
        });
      },

      logout: () => {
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
    }),
    { name: 'AuthStore' },
  ),
);

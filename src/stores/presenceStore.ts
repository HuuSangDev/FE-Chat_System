import { create } from 'zustand';
import type { UserPresence, UserStatus } from '../types/user.types';

interface PresenceState {
  presences: Record<string, UserPresence>; // userId -> UserPresence
  updatePresence: (presence: UserPresence) => void;
  getUserStatus: (userId: string) => UserStatus;
}

export const usePresenceStore = create<PresenceState>((set, get) => ({
  presences: {},

  updatePresence: (presence) =>
    set((state) => ({
      presences: {
        ...state.presences,
        [presence.userId]: presence,
      },
    })),

  getUserStatus: (userId) => {
    return get().presences[userId]?.status ?? 'offline';
  },
}));

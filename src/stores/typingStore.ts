import { create } from 'zustand';

export interface TypingUser {
  userId: string;
  userName: string;
  userAvatar?: string;
  timestamp: number;
}

interface TypingState {
  typingMap: Record<string, TypingUser[]>; // conversationId -> TypingUser[]
  setUserTyping: (
    conversationId: string,
    user: { userId: string; userName: string; userAvatar?: string },
    isTyping: boolean,
  ) => void;
  cleanExpiredTyping: () => void;
}

export const useTypingStore = create<TypingState>((set) => ({
  typingMap: {},

  setUserTyping: (conversationId, user, isTyping) =>
    set((state) => {
      const currentList = state.typingMap[conversationId] ?? [];
      let updatedList: TypingUser[];

      if (isTyping) {
        // Add or update timestamp + latest user info
        const exists = currentList.find((u) => u.userId === user.userId);
        if (exists) {
          updatedList = currentList.map((u) =>
            u.userId === user.userId
              ? {
                  ...u,
                  userName: user.userName || u.userName,
                  userAvatar: user.userAvatar ?? u.userAvatar,
                  timestamp: Date.now(),
                }
              : u,
          );
        } else {
          updatedList = [...currentList, { ...user, timestamp: Date.now() }];
        }
      } else {
        updatedList = currentList.filter((u) => u.userId !== user.userId);
      }

      return {
        typingMap: {
          ...state.typingMap,
          [conversationId]: updatedList,
        },
      };
    }),

  cleanExpiredTyping: () =>
    set((state) => {
      const now = Date.now();
      const updatedMap: Record<string, TypingUser[]> = {};

      Object.entries(state.typingMap).forEach(([convId, users]) => {
        const validUsers = users.filter((u) => now - u.timestamp < 4000);
        if (validUsers.length > 0) {
          updatedMap[convId] = validUsers;
        }
      });

      return { typingMap: updatedMap };
    }),
}));

import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import { STORAGE_KEYS } from '../lib/constants';

export type MainTab = 'chats' | 'calls' | 'users' | 'groups' | 'settings';
export type RightPanelType = 'info' | 'media' | 'thread';

interface UiState {
  activeTab: MainTab;
  theme: 'light' | 'dark' | 'system';
  isRightPanelOpen: boolean;
  rightPanelType: RightPanelType;
  activeThreadMessageId: string | null;
  incomingCall: {
    isOpen: boolean;
    callId?: string;
    callerName?: string;
    callerAvatar?: string;
    callType?: 'audio' | 'video';
  };
  setActiveTab: (tab: MainTab) => void;
  setTheme: (theme: 'light' | 'dark' | 'system') => void;
  toggleRightPanel: (open?: boolean) => void;
  setRightPanelType: (type: RightPanelType) => void;
  openThread: (messageId: string) => void;
  closeThread: () => void;
  setIncomingCall: (call: UiState['incomingCall']) => void;
}

const getInitialTheme = (): 'light' | 'dark' | 'system' => {
  const saved = localStorage.getItem(STORAGE_KEYS.THEME) as 'light' | 'dark' | 'system' | null;
  return saved ?? 'light';
};

export const useUiStore = create<UiState>()(
  devtools(
    (set) => ({
      activeTab: 'chats',
      theme: getInitialTheme(),
      isRightPanelOpen: false,
      rightPanelType: 'info',
      activeThreadMessageId: null,
      incomingCall: { isOpen: false },

      setActiveTab: (activeTab) => set({ activeTab }),

      setTheme: (theme) => {
        localStorage.setItem(STORAGE_KEYS.THEME, theme);
        const root = document.documentElement;
        if (theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
          root.classList.add('dark');
          root.setAttribute('data-theme', 'dark');
        } else {
          root.classList.remove('dark');
          root.setAttribute('data-theme', 'light');
        }
        set({ theme });
      },

      toggleRightPanel: (open) =>
        set((state) => ({
          isRightPanelOpen: open !== undefined ? open : !state.isRightPanelOpen,
        })),

      setRightPanelType: (rightPanelType) =>
        set({ rightPanelType, isRightPanelOpen: true }),

      openThread: (messageId) =>
        set({
          activeThreadMessageId: messageId,
          rightPanelType: 'thread',
          isRightPanelOpen: true,
        }),

      closeThread: () =>
        set({
          activeThreadMessageId: null,
          isRightPanelOpen: false,
        }),

      setIncomingCall: (incomingCall) => set({ incomingCall }),
    }),
    { name: 'UiStore' },
  ),
);

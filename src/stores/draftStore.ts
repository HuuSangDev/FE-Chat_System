import { create } from 'zustand';
import type { Message } from '../types/message.types';

interface DraftState {
  drafts: Record<string, string>; // conversationId -> text
  editingMessage: Message | null;
  replyingToMessage: Message | null;
  setDraft: (conversationId: string, text: string) => void;
  getDraft: (conversationId: string) => string;
  setEditingMessage: (message: Message | null) => void;
  setReplyingToMessage: (message: Message | null) => void;
}

export const useDraftStore = create<DraftState>((set, get) => ({
  drafts: {},
  editingMessage: null,
  replyingToMessage: null,

  setDraft: (conversationId, text) =>
    set((state) => ({
      drafts: {
        ...state.drafts,
        [conversationId]: text,
      },
    })),

  getDraft: (conversationId) => {
    return get().drafts[conversationId] ?? '';
  },

  setEditingMessage: (message) => set({ editingMessage: message }),

  setReplyingToMessage: (message) => set({ replyingToMessage: message }),
}));

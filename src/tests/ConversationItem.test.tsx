import { describe, it, expect, vi, beforeEach } from 'vitest';
import { fireEvent, screen, waitFor } from '@testing-library/react';
import { renderWithProviders } from './test-utils';
import { ConversationItem } from '../components/chat/conversation-list/ConversationItem';
import { conversationsApi } from '../features/conversations/conversations.api';
import type { Conversation } from '../types/conversation.types';

vi.mock('../features/conversations/conversations.api', () => ({
  conversationsApi: {
    markAsRead: vi.fn(),
    muteConversation: vi.fn(),
    pinConversation: vi.fn(),
    archiveConversation: vi.fn(),
    deleteOrHideConversation: vi.fn(),
  },
}));

const mockConv: Conversation = {
  id: 'conv-test-1',
  type: 'direct',
  title: 'Jessica Alba',
  isOnline: true,
  participants: [
    {
      userId: 'user-jessica',
      name: 'Jessica Alba',
      status: 'online',
      role: 'member',
    },
  ],
  lastMessage: {
    id: 'msg-test-1',
    senderId: 'user-jessica',
    senderName: 'Jessica',
    content: 'Are we meeting at 3 PM?',
    type: 'text',
    createdAt: new Date().toISOString(),
    status: 'read',
  },
  unreadCount: 3,
  unreadMentionsCount: 1,
  isPinned: true,
  isMuted: false,
  isArchived: false,
  updatedAt: new Date().toISOString(),
  createdAt: new Date().toISOString(),
};

describe('ConversationItem Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders conversation title, last message and unread count badge', () => {
    renderWithProviders(<ConversationItem conversation={mockConv} />);

    expect(screen.getByText('Jessica Alba')).toBeInTheDocument();
    expect(screen.getByText(/Are we meeting at 3 PM\?/)).toBeInTheDocument();
    expect(screen.getByText('3')).toBeInTheDocument();
  });

  it('invokes markAsRead, muteConversation, pinConversation and archiveConversation from context menu', async () => {
    vi.mocked(conversationsApi.markAsRead).mockResolvedValue({
      conversationId: 'conv-test-1',
      lastReadSeq: 10,
      unreadCount: 0,
    });
    vi.mocked(conversationsApi.muteConversation).mockResolvedValue({ muted: true });
    vi.mocked(conversationsApi.pinConversation).mockResolvedValue({ pinned: false });
    vi.mocked(conversationsApi.archiveConversation).mockResolvedValue({ archived: true });

    renderWithProviders(<ConversationItem conversation={mockConv} />);

    // Open menu -> Mark as read
    fireEvent.click(screen.getByLabelText('Tùy chọn cho Jessica Alba'));
    fireEvent.click(screen.getByText('Đánh dấu đã đọc'));
    await waitFor(() => {
      expect(conversationsApi.markAsRead).toHaveBeenCalledWith('conv-test-1', undefined);
    });

    // Open menu -> Mute
    fireEvent.click(screen.getByLabelText('Tùy chọn cho Jessica Alba'));
    fireEvent.click(screen.getByText('Tắt thông báo'));
    await waitFor(() => {
      expect(conversationsApi.muteConversation).toHaveBeenCalledWith('conv-test-1', { muted: true });
    });

    // Open menu -> Unpin (since isPinned: true)
    fireEvent.click(screen.getByLabelText('Tùy chọn cho Jessica Alba'));
    fireEvent.click(screen.getByText('Bỏ ghim hội thoại'));
    await waitFor(() => {
      expect(conversationsApi.pinConversation).toHaveBeenCalledWith('conv-test-1', { pinned: false });
    });

    // Open menu -> Archive
    fireEvent.click(screen.getByLabelText('Tùy chọn cho Jessica Alba'));
    fireEvent.click(screen.getByText('Lưu trữ hội thoại'));
    await waitFor(() => {
      expect(conversationsApi.archiveConversation).toHaveBeenCalledWith('conv-test-1', {
        archived: true,
      });
    });
  });
});

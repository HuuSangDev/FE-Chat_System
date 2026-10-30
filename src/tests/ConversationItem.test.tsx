import { describe, it, expect } from 'vitest';
import { screen } from '@testing-library/react';
import { renderWithProviders } from './test-utils';
import { ConversationItem } from '../components/chat/conversation-list/ConversationItem';
import type { Conversation } from '../types/conversation.types';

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
  updatedAt: new Date().toISOString(),
  createdAt: new Date().toISOString(),
};

describe('ConversationItem Component', () => {
  it('renders conversation title, last message and unread count badge', () => {
    renderWithProviders(<ConversationItem conversation={mockConv} />);

    expect(screen.getByText('Jessica Alba')).toBeInTheDocument();
    expect(screen.getByText(/Are we meeting at 3 PM\?/)).toBeInTheDocument();
    expect(screen.getByText('3')).toBeInTheDocument();
  });
});

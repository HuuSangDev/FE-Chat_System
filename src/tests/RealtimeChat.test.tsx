import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act, waitFor, screen, fireEvent } from '@testing-library/react';
import { QueryClientProvider } from '@tanstack/react-query';
import React from 'react';
import { useMessages } from '../features/messages/useMessages';
import { useConversations } from '../features/conversations/useConversations';
import { TypingIndicator } from '../components/chat/message-list/TypingIndicator';
import { ReactionChips } from '../components/chat/message-list/ReactionChips';
import { messagesApi } from '../features/messages/messages.api';
import { conversationsApi } from '../features/conversations/conversations.api';
import { socketClient } from '../services/socket/SocketClient';
import { createTestQueryClient, renderWithProviders } from './test-utils';
import { queryKeys } from '../lib/queryKeys';
import { useAuthStore } from '../stores/authStore';
import type { Conversation } from '../types/conversation.types';
import type { SocketEvent } from '../types/socket.types';

vi.mock('../features/messages/messages.api', () => ({
  messagesApi: {
    getMessages: vi.fn(),
    sendMessage: vi.fn(),
  },
}));

vi.mock('../features/conversations/conversations.api', () => ({
  conversationsApi: {
    getConversations: vi.fn(),
    markAsRead: vi.fn(),
  },
}));

describe('Realtime Chat & Conversation Sync', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useAuthStore.setState({
      user: {
        id: 'user_A',
        email: 'a@example.com',
        name: 'User A',
        status: 'online',
        createdAt: '2026-01-01T00:00:00Z',
      },
      isAuthenticated: true,
    });
  });

  const dispatchSocketEvent = (event: SocketEvent) => {
    (socketClient as unknown as { dispatch: (e: SocketEvent) => void }).dispatch(event);
  };

  it('appends incoming MESSAGE_NEW in realtime without F5 and deduplicates cleanly', async () => {
    const queryClient = createTestQueryClient();

    vi.mocked(messagesApi.getMessages).mockResolvedValue({
      items: [
        {
          id: 'm1',
          clientMsgId: 'c1',
          conversationId: 'conv_1',
          senderId: 'user_B',
          senderName: 'User B',
          type: 'text',
          content: 'Hello',
          status: 'sent',
          seq: 1,
          createdAt: '2026-12-12T10:00:00Z',
        },
      ],
      nextCursor: null,
      hasMore: false,
    });

    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    );

    const { result } = renderHook(() => useMessages('conv_1'), { wrapper });

    await waitFor(() => {
      expect(result.current.messages).toHaveLength(1);
    });

    // Simulate incoming message from User B via WebSocket
    act(() => {
      dispatchSocketEvent({
        type: 'MESSAGE_NEW',
        conversationId: 'conv_1',
        timestamp: '2026-12-12T10:01:00Z',
        message: {
          id: 'm2',
          clientMsgId: 'c2',
          conversationId: 'conv_1',
          senderId: 'user_B',
          senderName: 'User B',
          type: 'text',
          content: 'Realtime hello!',
          status: 'sent',
          seq: 2,
          createdAt: '2026-12-12T10:01:00Z',
        },
      });
    });

    await waitFor(() => {
      expect(result.current.messages).toHaveLength(2);
    });
    expect(result.current.messages[1]?.content).toBe('Realtime hello!');

    // Duplicate delivery of m2 should not duplicate in UI
    act(() => {
      dispatchSocketEvent({
        type: 'MESSAGE_NEW',
        conversationId: 'conv_1',
        timestamp: '2026-12-12T10:01:00Z',
        message: {
          id: 'm2',
          clientMsgId: 'c2',
          conversationId: 'conv_1',
          senderId: 'user_B',
          senderName: 'User B',
          type: 'text',
          content: 'Realtime hello!',
          status: 'sent',
          seq: 2,
          createdAt: '2026-12-12T10:01:00Z',
        },
      });
    });

    expect(result.current.messages).toHaveLength(2);
  });

  it('updates conversation list lastMessage and unreadCount in realtime on MESSAGE_NEW', async () => {
    const queryClient = createTestQueryClient();
    const initialConversations: Conversation[] = [
      {
        id: 'conv_1',
        type: 'direct',
        title: 'User B',
        participants: [],
        unreadCount: 0,
        unreadMentionsCount: 0,
        updatedAt: '2026-12-12T09:00:00Z',
        createdAt: '2026-12-12T09:00:00Z',
      },
      {
        id: 'conv_2',
        type: 'direct',
        title: 'User C',
        participants: [],
        unreadCount: 0,
        unreadMentionsCount: 0,
        updatedAt: '2026-12-12T09:30:00Z',
        createdAt: '2026-12-12T09:30:00Z',
      },
    ];

    vi.mocked(conversationsApi.getConversations).mockResolvedValue(initialConversations);

    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    );

    const { result } = renderHook(() => useConversations(), { wrapper });

    await waitFor(() => {
      expect(result.current.data).toHaveLength(2);
    });

    // Incoming message in conv_1 from User B -> moves conv_1 to top & increments unreadCount
    act(() => {
      dispatchSocketEvent({
        type: 'MESSAGE_NEW',
        conversationId: 'conv_1',
        timestamp: '2026-12-12T10:05:00Z',
        message: {
          id: 'm10',
          clientMsgId: 'c10',
          conversationId: 'conv_1',
          senderId: 'user_B',
          senderName: 'User B',
          type: 'text',
          content: 'Ping realtime',
          status: 'sent',
          seq: 10,
          createdAt: '2026-12-12T10:05:00Z',
        },
      });
    });

    await waitFor(() => {
      const list = queryClient.getQueryData<Conversation[]>(queryKeys.conversations.list());
      expect(list?.[0]?.id).toBe('conv_1');
      expect(list?.[0]?.lastMessage?.content).toBe('Ping realtime');
      expect(list?.[0]?.unreadCount).toBe(1);
    });

    // Self-sent message in conv_2 -> moves conv_2 to top but does NOT increment unreadCount
    act(() => {
      dispatchSocketEvent({
        type: 'MESSAGE_NEW',
        conversationId: 'conv_2',
        timestamp: '2026-12-12T10:06:00Z',
        message: {
          id: 'm11',
          clientMsgId: 'c11',
          conversationId: 'conv_2',
          senderId: 'user_A',
          senderName: 'User A',
          type: 'text',
          content: 'Self echo',
          status: 'sent',
          seq: 11,
          createdAt: '2026-12-12T10:06:00Z',
        },
      });
    });

    await waitFor(() => {
      const list = queryClient.getQueryData<Conversation[]>(queryKeys.conversations.list());
      expect(list?.[0]?.id).toBe('conv_2');
      expect(list?.[0]?.unreadCount).toBe(0);
    });
  });

  it('renders TypingIndicator with user avatar, name, and "đang nhập..." inside chat area', () => {
    renderWithProviders(
      <TypingIndicator
        typingUsers={[
          {
            userId: 'user_B',
            userName: 'Nguyễn Văn B',
            userAvatar: 'https://example.com/b.png',
            timestamp: Date.now(),
          },
        ]}
      />,
    );

    expect(screen.getByText('Nguyễn Văn B đang nhập...')).toBeInTheDocument();
    expect(screen.getByAltText('Nguyễn Văn B')).toHaveAttribute('src', 'https://example.com/b.png');
  });

  it('updates message reactions in realtime via REACTION_UPDATED and renders ReactionChips', async () => {
    const queryClient = createTestQueryClient();

    vi.mocked(messagesApi.getMessages).mockResolvedValue({
      items: [
        {
          id: 'm1',
          clientMsgId: 'c1',
          conversationId: 'conv_1',
          senderId: 'user_B',
          senderName: 'User B',
          type: 'text',
          content: 'React to me',
          status: 'sent',
          seq: 1,
          createdAt: '2026-12-12T10:00:00Z',
        },
      ],
      nextCursor: null,
      hasMore: false,
    });

    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    );

    const { result } = renderHook(() => useMessages('conv_1'), { wrapper });

    await waitFor(() => {
      expect(result.current.messages).toHaveLength(1);
    });

    act(() => {
      dispatchSocketEvent({
        type: 'REACTION_UPDATED',
        conversationId: 'conv_1',
        messageId: 'm1',
        timestamp: '2026-12-12T10:02:00Z',
        reactions: [
          {
            emoji: '❤️',
            count: 2,
            userIds: ['user_A', 'user_B'],
            reactedByMe: false,
          },
        ],
      });
    });

    await waitFor(() => {
      const updatedMsg = result.current.messages[0];
      expect(updatedMsg?.reactions).toHaveLength(1);
      expect(updatedMsg?.reactions?.[0]?.emoji).toBe('❤️');
      expect(updatedMsg?.reactions?.[0]?.reactedByMe).toBe(true);
    });

    const onToggle = vi.fn();
    renderWithProviders(
      <ReactionChips
        reactions={result.current.messages[0]?.reactions}
        onToggleReaction={onToggle}
      />,
    );

    const chip = screen.getByRole('button');
    expect(chip).toHaveTextContent('❤️');
    expect(chip).toHaveTextContent('2');
    fireEvent.click(chip);
    expect(onToggle).toHaveBeenCalledWith('❤️');
  });
});

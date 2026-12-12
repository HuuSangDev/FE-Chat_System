import { describe, it, expect, vi, beforeEach } from 'vitest';
import { fireEvent, screen, waitFor } from '@testing-library/react';
import { renderWithProviders } from './test-utils';
import { MessageBubble } from '../components/chat/message-list/MessageBubble';
import { MessageList } from '../components/chat/message-list/MessageList';
import { Composer } from '../components/chat/composer/Composer';
import { ThreadPanel } from '../components/chat/thread/ThreadPanel';
import { messagesApi } from '../features/messages/messages.api';
import { conversationsApi } from '../features/conversations/conversations.api';
import { useAuthStore } from '../stores/authStore';
import { useDraftStore } from '../stores/draftStore';
import type { Message } from '../types/message.types';

vi.mock('../features/messages/messages.api', () => ({
  messagesApi: {
    getMessageById: vi.fn(),
    getThreadMessages: vi.fn(),
    sendMessage: vi.fn(),
    forwardMessage: vi.fn(),
    editMessage: vi.fn(),
    deleteMessage: vi.fn(),
    toggleReaction: vi.fn(),
  },
}));

vi.mock('../features/conversations/conversations.api', () => ({
  conversationsApi: {
    getConversations: vi.fn(),
  },
}));

const makeMessage = (overrides: Partial<Message> = {}): Message => ({
  id: 'msg-1',
  conversationId: 'conv-1',
  senderId: 'user-1',
  senderName: 'Alice',
  clientMsgId: 'c-1',
  type: 'text',
  content: 'Hello world',
  status: 'read',
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  ...overrides,
});

describe('Message Actions (3.5.7, 3.5.9, 3.5.11)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useAuthStore.setState({
      user: {
        id: 'user-1',
        email: 'alice@example.com',
        name: 'Alice',
        status: 'online',
        createdAt: '2026-01-01T00:00:00Z',
      },
      isAuthenticated: true,
    });
  });

  it('3.5.9: edits message inline with Enter and hides edit option after 15-minute window', async () => {
    const recentMsg = makeMessage({ id: 'msg-recent', content: 'Original text' });
    vi.mocked(messagesApi.editMessage).mockResolvedValue({
      ...recentMsg,
      content: 'Updated text',
      isEdited: true,
    });

    renderWithProviders(<MessageBubble message={recentMsg} />);

    // Open context menu via right click
    fireEvent.contextMenu(screen.getByText('Original text'));
    fireEvent.click(screen.getByText('Chỉnh sửa'));

    const textarea = screen.getByLabelText('Nội dung chỉnh sửa tin nhắn');
    fireEvent.change(textarea, { target: { value: 'Updated text' } });
    fireEvent.keyDown(textarea, { key: 'Enter' });

    await waitFor(() => {
      expect(messagesApi.editMessage).toHaveBeenCalledWith('conv-1', 'msg-recent', 'Updated text');
    });

    // Expired message (>15m) hides "Chỉnh sửa"
    const expiredMsg = makeMessage({
      id: 'msg-old',
      content: 'Old text',
      createdAt: new Date(Date.now() - 20 * 60 * 1000).toISOString(),
    });
    renderWithProviders(<MessageBubble message={expiredMsg} />);
    fireEvent.contextMenu(screen.getByText('Old text'));
    expect(screen.queryByText('Chỉnh sửa')).not.toBeInTheDocument();

    // Edited badge displays "(đã chỉnh sửa)"
    const editedMsg = makeMessage({ id: 'msg-edited', content: 'Edited msg', isEdited: true });
    renderWithProviders(<MessageBubble message={editedMsg} />);
    expect(screen.getByText('(đã chỉnh sửa)')).toBeInTheDocument();
  });

  it('3.5.11: supports delete for me and recall for all, and renders recalled placeholder', async () => {
    const myMsg = makeMessage({ id: 'msg-del', content: 'To delete' });
    vi.mocked(messagesApi.deleteMessage).mockResolvedValue(undefined);

    renderWithProviders(<MessageBubble message={myMsg} />);

    fireEvent.contextMenu(screen.getByText('To delete'));
    expect(screen.getByText('Xóa phía tôi')).toBeInTheDocument();
    expect(screen.getByText('Thu hồi với mọi người')).toBeInTheDocument();

    fireEvent.click(screen.getByText('Thu hồi với mọi người'));
    await waitFor(() => {
      expect(messagesApi.deleteMessage).toHaveBeenCalledWith('conv-1', 'msg-del', 'all');
    });

    // Group admin can recall another member's message
    const otherMsg = makeMessage({ id: 'msg-other', senderId: 'user-2', content: 'Member msg' });
    renderWithProviders(
      <MessageBubble message={otherMsg} conversationType="group" myRole="admin" />,
    );
    fireEvent.contextMenu(screen.getByText('Member msg'));
    expect(screen.getByText('Thu hồi với mọi người')).toBeInTheDocument();

    // Recalled placeholder
    const recalledMsg = makeMessage({
      id: 'msg-recalled',
      isRecalled: true,
      content: 'Old hidden content',
    });
    renderWithProviders(<MessageBubble message={recalledMsg} />);
    expect(screen.getByText('Tin nhắn đã được thu hồi')).toBeInTheDocument();
  });

  it('3.5.7: jumping to unloaded quoted message calls getMessageById, fetches older pages, and highlights target', async () => {
    const origMsg = makeMessage({ id: 'msg-orig', content: 'Original quoted message' });
    const replyMsg = makeMessage({
      id: 'msg-reply',
      content: 'Replying to original',
      replyTo: {
        id: 'msg-orig',
        senderId: 'user-1',
        senderName: 'Alice',
        content: 'Original quoted message',
        type: 'text',
      },
    });

    vi.mocked(messagesApi.getMessageById).mockResolvedValue(origMsg);
    const onFetchMore = vi.fn().mockResolvedValue(undefined);

    const { rerender } = renderWithProviders(
      <MessageList
        messages={[replyMsg]}
        isLoading={false}
        hasMore
        onFetchMore={onFetchMore}
      />,
    );

    fireEvent.click(screen.getByTitle('Nhảy tới tin nhắn gốc'));

    await waitFor(() => {
      expect(messagesApi.getMessageById).toHaveBeenCalledWith('msg-orig');
      expect(onFetchMore).toHaveBeenCalled();
    });

    // Simulate older page arriving with origMsg
    rerender(
      <MessageList
        messages={[origMsg, replyMsg]}
        isLoading={false}
        hasMore={false}
        onFetchMore={onFetchMore}
      />,
    );

    await waitFor(() => {
      const targetEl = document.querySelector('[data-message-id="msg-orig"]');
      expect(targetEl?.className).toContain('ring-2');
    });
  });

  it('3.7.2: forwards message via ForwardMessageModal and displays forwarded label', async () => {
    vi.mocked(conversationsApi.getConversations).mockResolvedValue([
      {
        id: 'conv-target-1',
        type: 'direct',
        title: 'Bob Target',
        participants: [],
        unreadCount: 0,
        unreadMentionsCount: 0,
        updatedAt: '2026-01-01T00:00:00Z',
        createdAt: '2026-01-01T00:00:00Z',
      },
    ]);
    vi.mocked(messagesApi.forwardMessage).mockResolvedValue({
      sourceMessageId: 'msg-fwd-src',
      totalRequested: 1,
      successCount: 1,
      failureCount: 0,
      results: [{ conversationId: 'conv-target-1', success: true }],
    });

    const fwdMsg = makeMessage({
      id: 'msg-fwd-src',
      content: 'Forward me',
      forwardedFrom: {
        messageId: 'msg-0',
        senderId: 'user-2',
        senderName: 'Bob',
        conversationId: 'conv-0',
      },
    });

    renderWithProviders(<MessageBubble message={fwdMsg} />);
    expect(screen.getByText(/Đã chuyển tiếp từ Bob/i)).toBeInTheDocument();

    fireEvent.contextMenu(screen.getByText('Forward me'));
    fireEvent.click(screen.getByText('Chuyển tiếp'));

    await waitFor(() => {
      expect(screen.getByText('Bob Target')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByText('Bob Target'));
    fireEvent.click(screen.getByRole('button', { name: /Chuyển tiếp/i }));

    await waitFor(() => {
      expect(messagesApi.forwardMessage).toHaveBeenCalledWith('msg-fwd-src', ['conv-target-1']);
    });
  });

  it('3.7.4: syncs reply chip in Composer and sends replies inside ThreadPanel', async () => {
    const parentMsg = makeMessage({
      id: 'msg-parent',
      conversationId: 'conv-1',
      senderName: 'Alice',
      content: 'Parent message',
      threadCount: 2,
    });
    const replyMsg = makeMessage({
      id: 'msg-rep-1',
      conversationId: 'conv-1',
      senderName: 'Bob',
      content: 'First thread reply',
    });

    vi.mocked(messagesApi.getMessageById).mockResolvedValue(parentMsg);
    vi.mocked(messagesApi.getThreadMessages).mockResolvedValue({
      items: [replyMsg],
      nextCursor: null,
      hasMore: false,
    });
    vi.mocked(messagesApi.sendMessage).mockResolvedValue(
      makeMessage({ id: 'msg-rep-2', content: 'New thread reply' }),
    );

    // 1. ThreadLink shows "Xem 2 trả lời"
    renderWithProviders(<MessageBubble message={parentMsg} />);
    expect(screen.getByText('Xem 2 trả lời')).toBeInTheDocument();

    // 2. Composer reply chip syncs with draftStore and passes replyToMessageId
    useDraftStore.getState().setReplyingToMessage(parentMsg);
    renderWithProviders(<Composer conversationId="conv-1" />);
    expect(screen.getByText(/Đang trả lời Alice/i)).toBeInTheDocument();

    // 3. ThreadPanel loads parent + replies and sends reply with replyToMessageId
    renderWithProviders(<ThreadPanel messageId="msg-parent" />);
    await waitFor(() => {
      expect(screen.getByText('First thread reply')).toBeInTheDocument();
    });

    const input = screen.getByPlaceholderText('Trả lời trong luồng...');
    fireEvent.change(input, { target: { value: 'New thread reply' } });
    fireEvent.click(screen.getByLabelText('Gửi phản hồi'));

    await waitFor(() => {
      expect(messagesApi.sendMessage).toHaveBeenCalledWith(
        expect.objectContaining({
          conversationId: 'conv-1',
          content: 'New thread reply',
          replyToMessageId: 'msg-parent',
        }),
      );
    });
  });
});

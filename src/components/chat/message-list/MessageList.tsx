import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { isSameDay, parseISO } from 'date-fns';
import { toast } from 'sonner';
import { DateSeparator } from './DateSeparator';
import { MessageBubble } from './MessageBubble';
import { TypingIndicator } from './TypingIndicator';
import { LoadingSkeleton } from '../../common/LoadingSkeleton';
import { EmptyState } from '../../common/EmptyState';
import { messagesApi } from '../../../features/messages/messages.api';
import type { Message } from '../../../types/message.types';
import type { TypingUser } from '../../../stores/typingStore';

interface MessageListProps {
  messages: Message[];
  isLoading: boolean;
  hasMore?: boolean;
  onLoadMore?: () => void;
  onFetchMore?: () => Promise<unknown>;
  isLoadingMore?: boolean;
  typingUsers?: TypingUser[];
  conversationType?: 'direct' | 'group';
  myRole?: 'owner' | 'admin' | 'member';
}

export const MessageList: React.FC<MessageListProps> = ({
  messages,
  isLoading,
  hasMore,
  onLoadMore,
  onFetchMore,
  isLoadingMore,
  typingUsers = [],
  conversationType = 'direct',
  myRole = 'member',
}) => {
  const bottomRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const highlightTimerRef = useRef<number | null>(null);
  const [highlightedMessageId, setHighlightedMessageId] = useState<string | null>(null);
  const [pendingJumpId, setPendingJumpId] = useState<string | null>(null);
  const jumpAttemptsRef = useRef(0);

  const highlightAndScroll = useCallback((targetId: string) => {
    const container = scrollContainerRef.current;
    const targetEl = container?.querySelector<HTMLElement>(`[data-message-id="${targetId}"]`);
    if (targetEl) {
      targetEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    setHighlightedMessageId(targetId);
    if (highlightTimerRef.current) {
      window.clearTimeout(highlightTimerRef.current);
    }
    highlightTimerRef.current = window.setTimeout(() => {
      setHighlightedMessageId(null);
    }, 2200);
  }, []);

  useEffect(() => {
    return () => {
      if (highlightTimerRef.current) {
        window.clearTimeout(highlightTimerRef.current);
      }
    };
  }, []);

  // Auto-scroll to bottom on initial load, new incoming messages, or typing indicator appearing
  useEffect(() => {
    if (pendingJumpId || highlightedMessageId) return;
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, typingUsers.length, pendingJumpId, highlightedMessageId]);

  // Continue loading older pages until the jump target appears in messages
  useEffect(() => {
    if (!pendingJumpId) return;

    const found = messages.some((m) => m.id === pendingJumpId);
    if (found) {
      const targetId = pendingJumpId;
      setPendingJumpId(null);
      jumpAttemptsRef.current = 0;
      window.requestAnimationFrame(() => highlightAndScroll(targetId));
      return;
    }

    if (hasMore && (onFetchMore || onLoadMore) && jumpAttemptsRef.current < 10 && !isLoadingMore) {
      jumpAttemptsRef.current += 1;
      if (onFetchMore) {
        void onFetchMore();
      } else {
        onLoadMore?.();
      }
    } else if (!hasMore || jumpAttemptsRef.current >= 10) {
      setPendingJumpId(null);
      jumpAttemptsRef.current = 0;
      toast.info('Không tìm thấy tin nhắn gốc trong lịch sử đã tải');
    }
  }, [pendingJumpId, messages, hasMore, isLoadingMore, onFetchMore, onLoadMore, highlightAndScroll]);

  const handleJumpToMessage = useCallback(
    async (targetMessageId: string) => {
      if (!targetMessageId) return;
      const alreadyLoaded = messages.some((m) => m.id === targetMessageId);
      if (alreadyLoaded) {
        highlightAndScroll(targetMessageId);
        return;
      }

      try {
        await messagesApi.getMessageById(targetMessageId);
        jumpAttemptsRef.current = 0;
        setPendingJumpId(targetMessageId);
      } catch {
        toast.error('Tin nhắn gốc không tồn tại hoặc đã bị xóa');
      }
    },
    [messages, highlightAndScroll],
  );

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    if (e.currentTarget.scrollTop === 0 && hasMore && !isLoadingMore) {
      onLoadMore?.();
    }
  };

  const messageMap = useMemo(
    () => new Map(messages.map((m) => [m.id, m])),
    [messages],
  );

  if (isLoading) {
    return <LoadingSkeleton type="message" count={6} />;
  }

  if (messages.length === 0) {
    return (
      <div className="flex flex-1 flex-col justify-between">
        <div className="flex flex-1 items-center justify-center p-6">
          <EmptyState
            title="Chưa có tin nhắn nào"
            description="Gửi tin nhắn đầu tiên để bắt đầu cuộc trò chuyện!"
          />
        </div>
        <TypingIndicator typingUsers={typingUsers} />
      </div>
    );
  }

  return (
    <div
      ref={scrollContainerRef}
      onScroll={handleScroll}
      className="flex-1 overflow-y-auto py-4 space-y-1"
    >
      {isLoadingMore && (
        <div className="py-2 text-center text-xs text-slate-400 animate-pulse">
          Đang tải tin nhắn cũ hơn...
        </div>
      )}

      {messages.map((message, index) => {
        const prevMessage = messages[index - 1];
        const isFirstOfGroup = !prevMessage || prevMessage.senderId !== message.senderId;

        const showDateSeparator =
          !prevMessage ||
          !isSameDay(parseISO(prevMessage.createdAt), parseISO(message.createdAt));

        return (
          <React.Fragment key={message.id || message.clientMsgId}>
            {showDateSeparator && <DateSeparator date={message.createdAt} />}
            <MessageBubble
              message={message}
              showAvatar={isFirstOfGroup}
              isHighlighted={highlightedMessageId === message.id}
              onJumpToMessage={(id) => void handleJumpToMessage(id)}
              replyTargetMessage={message.replyTo ? messageMap.get(message.replyTo.id) : undefined}
              conversationType={conversationType}
              myRole={myRole}
            />
          </React.Fragment>
        );
      })}

      <TypingIndicator typingUsers={typingUsers} />

      <div ref={bottomRef} />
    </div>
  );
};

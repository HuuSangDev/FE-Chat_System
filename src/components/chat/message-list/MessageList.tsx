import React, { useRef, useEffect } from 'react';
import { DateSeparator } from './DateSeparator';
import { MessageBubble } from './MessageBubble';
import { LoadingSkeleton } from '../../common/LoadingSkeleton';
import { EmptyState } from '../../common/EmptyState';
import { isSameDay, parseISO } from 'date-fns';
import type { Message } from '../../../types/message.types';

interface MessageListProps {
  messages: Message[];
  isLoading: boolean;
  hasMore?: boolean;
  onLoadMore?: () => void;
  isLoadingMore?: boolean;
}

export const MessageList: React.FC<MessageListProps> = ({
  messages,
  isLoading,
  hasMore,
  onLoadMore,
  isLoadingMore,
}) => {
  const bottomRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom on initial load & new incoming messages
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    if (e.currentTarget.scrollTop === 0 && hasMore && !isLoadingMore) {
      onLoadMore?.();
    }
  };

  if (isLoading) {
    return <LoadingSkeleton type="message" count={6} />;
  }

  if (messages.length === 0) {
    return (
      <div className="flex flex-1 items-center justify-center p-6">
        <EmptyState
          title="Chưa có tin nhắn nào"
          description="Gửi tin nhắn đầu tiên để bắt đầu cuộc trò chuyện!"
        />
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
            />
          </React.Fragment>
        );
      })}

      <div ref={bottomRef} />
    </div>
  );
};

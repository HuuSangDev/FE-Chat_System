import React, { useEffect, useRef, useState } from 'react';
import { Loader2, Send } from 'lucide-react';
import { useThread } from '../../../features/messages/useThread';
import { useSendMessage } from '../../../features/messages/useSendMessage';
import { MessageBubble } from '../message-list/MessageBubble';
import { LoadingSkeleton } from '../../common/LoadingSkeleton';
import { Button } from '../../ui';

interface ThreadPanelProps {
  messageId: string;
}

export const ThreadPanel: React.FC<ThreadPanelProps> = ({ messageId }) => {
  const [replyText, setReplyText] = useState('');
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const {
    parentMessage,
    replies,
    isLoading,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
  } = useThread(messageId);

  const { mutate: sendReply, isPending: isSending } = useSendMessage(
    parentMessage?.conversationId ?? '',
  );

  // Infinite scroll for thread replies
  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel || !hasNextPage || 'undefined' === typeof IntersectionObserver) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && hasNextPage && !isFetchingNextPage) {
          void fetchNextPage();
        }
      },
      { threshold: 0.1 },
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  const handleSendReply = () => {
    if (!replyText.trim() || !parentMessage) return;

    const clientMsgId = `cmsg-thread-${Date.now()}`;
    sendReply({
      clientMsgId,
      content: replyText.trim(),
      replyToMessageId: messageId,
      parentMessageId: messageId,
    });
    setReplyText('');
  };

  return (
    <div className="flex h-full flex-col justify-between">
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {isLoading ? (
          <LoadingSkeleton count={3} />
        ) : (
          <>
            {parentMessage && (
              <div className="border-b border-slate-200 pb-3 dark:border-slate-800">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-2">
                  Tin nhắn gốc
                </span>
                <MessageBubble message={parentMessage} />
              </div>
            )}

            <div className="space-y-2">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                Phản hồi ({Math.max(replies.length, parentMessage?.threadCount ?? 0)})
              </span>
              {0 === replies.length ? (
                <p className="py-4 text-center text-xs text-slate-400">
                  Chưa có phản hồi nào. Hãy bắt đầu thảo luận!
                </p>
              ) : (
                replies.map((reply) => (
                  <MessageBubble
                    key={reply.id}
                    message={reply}
                    replyTargetMessage={parentMessage ?? undefined}
                  />
                ))
              )}

              <div ref={sentinelRef} className="h-1" />

              {isFetchingNextPage && (
                <div className="flex items-center justify-center py-2 text-xs text-slate-400 gap-1.5">
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-primary-500" />
                  <span>Đang tải thêm phản hồi...</span>
                </div>
              )}

              {hasNextPage && !isFetchingNextPage && (
                <button
                  type="button"
                  onClick={() => void fetchNextPage()}
                  className="w-full py-1.5 text-center text-xs font-medium text-primary-600 hover:text-primary-700 dark:text-primary-400"
                >
                  Tải thêm phản hồi
                </button>
              )}
            </div>
          </>
        )}
      </div>

      {/* Thread reply composer */}
      <div className="border-t border-slate-200 p-3 dark:border-slate-800 bg-white dark:bg-slate-900">
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={replyText}
            onChange={(e) => setReplyText(e.target.value)}
            onKeyDown={(e) => 'Enter' === e.key && handleSendReply()}
            placeholder="Trả lời trong luồng..."
            className="flex-1 rounded-xl bg-slate-100 px-3 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500/30 dark:bg-slate-800 dark:text-slate-200"
          />
          <Button
            type="button"
            variant="primary"
            size="icon"
            onClick={handleSendReply}
            disabled={!replyText.trim() || !parentMessage || isSending}
            className="h-8 w-8 rounded-full"
            aria-label="Gửi phản hồi"
          >
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
};

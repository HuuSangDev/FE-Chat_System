import React, { useState } from 'react';
import { Send } from 'lucide-react';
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
  const { data: replies, isLoading } = useThread(messageId);

  // Parent message placeholder or first message
  const parentMessage = replies?.[0];
  const { mutate: sendReply, isPending: isSending } = useSendMessage(
    parentMessage?.conversationId ?? '',
  );

  const handleSendReply = () => {
    if (!replyText.trim() || !parentMessage) return;

    const clientMsgId = `cmsg-thread-${Date.now()}`;
    sendReply({
      clientMsgId,
      content: replyText.trim(),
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
                Phản hồi ({Math.max(0, (replies?.length ?? 1) - 1)})
              </span>
              {replies?.slice(1).map((reply) => (
                <MessageBubble key={reply.id} message={reply} />
              ))}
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
            onKeyDown={(e) => e.key === 'Enter' && handleSendReply()}
            placeholder="Trả lời trong luồng..."
            className="flex-1 rounded-xl bg-slate-100 px-3 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500/30 dark:bg-slate-800 dark:text-slate-200"
          />
          <Button
            variant="primary"
            size="icon"
            onClick={handleSendReply}
            disabled={!replyText.trim() || isSending}
            className="h-8 w-8 rounded-full"
          >
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
};

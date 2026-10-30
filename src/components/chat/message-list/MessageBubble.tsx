import React, { useState } from 'react';
import { Avatar } from '../../ui';
import { MessageStatusTick } from './MessageStatusTick';
import { ReactionChips } from './ReactionChips';
import { ThreadLink } from './ThreadLink';
import { HoverActions } from '../message-menu/HoverActions';
import { MessageContextMenu } from '../message-menu/MessageContextMenu';
import { TranslatedText } from '../translate/TranslatedText';
import { ImageMessage } from '../media/ImageMessage';
import { VideoMessage } from '../media/VideoMessage';
import { DocumentCard } from '../media/DocumentCard';
import { AudioMessage } from '../media/AudioMessage';
import { useAuthStore } from '../../../stores/authStore';
import { useDraftStore } from '../../../stores/draftStore';
import { useUiStore } from '../../../stores/uiStore';
import { useReaction } from '../../../features/messages/useReaction';
import { useTranslate } from '../../../features/messages/useTranslate';
import { useDeleteMessage } from '../../../features/messages/useDeleteMessage';
import { useClipboard } from '../../../hooks/useClipboard';
import { formatMessageTime } from '../../../lib/dateFormat';
import { cn } from '../../../lib/cn';
import type { Message } from '../../../types/message.types';

interface MessageBubbleProps {
  message: Message;
  showAvatar?: boolean;
}

export const MessageBubble: React.FC<MessageBubbleProps> = ({ message, showAvatar = true }) => {
  const currentUserId = useAuthStore((s) => s.user?.id);
  const isMe = message.senderId === currentUserId;

  const setEditingMessage = useDraftStore((s) => s.setEditingMessage);
  const openThread = useUiStore((s) => s.openThread);

  const { mutate: toggleReaction } = useReaction(message.conversationId);
  const { mutate: translateMessage } = useTranslate(message.conversationId);
  const { mutate: deleteMessage } = useDeleteMessage(message.conversationId);
  const { copy } = useClipboard();

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [menuCoords, setMenuCoords] = useState<{ top: number; left: number; align?: 'left' | 'right' } | null>(null);

  const handleOpenMenu = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setMenuCoords({
      top: rect.bottom + 4,
      left: rect.left,
      align: isMe ? 'right' : 'left',
    });
    setIsMenuOpen(true);
  };

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    setMenuCoords({
      top: e.clientY,
      left: e.clientX,
      align: isMe ? 'right' : 'left',
    });
    setIsMenuOpen(true);
  };

  return (
    <div
      onContextMenu={handleContextMenu}
      className={cn(
        'group relative flex w-full gap-2 px-4 py-1 transition-colors select-text',
        isMe ? 'justify-end' : 'justify-start',
      )}
    >
      {/* Incoming Avatar */}
      {!isMe && (
        <div className="w-8 shrink-0">
          {showAvatar ? (
            <Avatar src={message.senderAvatar} name={message.senderName} size="sm" />
          ) : (
            <div className="w-8" />
          )}
        </div>
      )}

      {/* Bubble Container */}
      <div className={cn('relative max-w-[75%] sm:max-w-[65%]', isMe && 'items-end')}>
        {/* Hover Quick Action Buttons */}
        <HoverActions
          isMe={isMe}
          onQuickReaction={(emoji) => toggleReaction({ messageId: message.id, emoji })}
          onOpenMenu={handleOpenMenu}
        />

        {/* Sender Name in Group Chat */}
        {!isMe && showAvatar && (
          <span className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1 pl-1">
            {message.senderName}
          </span>
        )}

        {/* Main Bubble Box */}
        <div
          className={cn(
            'relative rounded-2xl px-3.5 py-2 text-sm shadow-xs transition-shadow',
            isMe
              ? 'bg-primary-600 text-white rounded-br-xs'
              : 'bg-slate-100 text-slate-900 rounded-bl-xs dark:bg-slate-800 dark:text-slate-100',
            message.status === 'failed' && 'border border-rose-500 bg-rose-50 text-rose-900 dark:bg-rose-950/40',
          )}
        >
          {/* Reply-To Preview Link */}
          {message.replyTo && (
            <div
              className={cn(
                'mb-1.5 rounded-lg border-l-2 p-1.5 text-xs',
                isMe
                  ? 'border-white/80 bg-white/10 text-white/90'
                  : 'border-primary-500 bg-slate-200/50 dark:bg-slate-700/50 text-slate-700 dark:text-slate-300',
              )}
            >
              <span className="font-semibold">{message.replyTo.senderName}</span>
              <p className="truncate text-[11px]">{message.replyTo.content}</p>
            </div>
          )}

          {/* Media Attachments */}
          {message.attachments && message.attachments.length > 0 && (
            <div className="mb-1.5 space-y-1.5">
              {message.attachments.map((att, idx) => {
                if (att.mimeType.startsWith('image/')) {
                  return <ImageMessage key={idx} attachment={att} />;
                }
                if (att.mimeType.startsWith('video/')) {
                  return <VideoMessage key={idx} attachment={att} />;
                }
                if (att.mimeType.startsWith('audio/')) {
                  return <AudioMessage key={idx} attachment={att} />;
                }
                return <DocumentCard key={idx} attachment={att} />;
              })}
            </div>
          )}

          {/* Text Content */}
          {message.content && (
            <p className={cn('whitespace-pre-wrap break-words leading-relaxed', message.isRecalled && 'italic opacity-60')}>
              {message.content}
            </p>
          )}

          {/* Translated Text */}
          <TranslatedText translation={message.translation} />

          {/* Timestamp & Status Footer */}
          <div
            className={cn(
              'mt-1 flex items-center justify-end gap-1 text-[10px] select-none',
              isMe ? 'text-primary-100' : 'text-slate-400',
            )}
          >
            {message.isEdited && <span className="italic mr-0.5">(đã sửa)</span>}
            <span>{formatMessageTime(message.createdAt)}</span>
            {isMe && <MessageStatusTick status={message.status} />}
          </div>
        </div>

        {/* Reaction Chips */}
        <ReactionChips
          reactions={message.reactions}
          onToggleReaction={(emoji) => toggleReaction({ messageId: message.id, emoji })}
          className={isMe ? 'justify-end' : 'justify-start'}
        />

        {/* Thread Link */}
        {message.threadCount !== undefined && message.threadCount > 0 && (
          <div className={cn('flex', isMe ? 'justify-end' : 'justify-start')}>
            <ThreadLink count={message.threadCount} onClick={() => openThread(message.id)} />
          </div>
        )}
      </div>

      {/* Context Menu Modal / Dropdown */}
      <MessageContextMenu
        isOpen={isMenuOpen}
        onClose={() => setIsMenuOpen(false)}
        coords={menuCoords}
        isMe={isMe}
        onCopy={() => void copy(message.content)}
        onEdit={() => setEditingMessage(message)}
        onReplyInThread={() => openThread(message.id)}
        onTranslate={() => translateMessage({ messageId: message.id, targetLang: 'vi' })}
        onDelete={() => deleteMessage(message.id)}
      />
    </div>
  );
};

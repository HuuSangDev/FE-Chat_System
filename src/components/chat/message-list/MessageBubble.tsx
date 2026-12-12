import React, { useEffect, useRef, useState } from 'react';
import { Check, Forward, X } from 'lucide-react';
import { Avatar } from '../../ui';
import { MessageStatusTick } from './MessageStatusTick';
import { ReactionChips } from './ReactionChips';
import { ThreadLink } from './ThreadLink';
import { HoverActions } from '../message-menu/HoverActions';
import { MessageContextMenu } from '../message-menu/MessageContextMenu';
import { ForwardMessageModal } from '../message-menu/ForwardMessageModal';
import { TranslatedText } from '../translate/TranslatedText';
import { ImageMessage } from '../media/ImageMessage';
import { VideoMessage } from '../media/VideoMessage';
import { DocumentCard } from '../media/DocumentCard';
import { AudioMessage } from '../media/AudioMessage';
import { useAuthStore } from '../../../stores/authStore';
import { useDraftStore } from '../../../stores/draftStore';
import { useUiStore } from '../../../stores/uiStore';
import { useEditMessage } from '../../../features/messages/useEditMessage';
import { useReaction } from '../../../features/messages/useReaction';
import { useTranslate } from '../../../features/messages/useTranslate';
import { useDeleteMessage } from '../../../features/messages/useDeleteMessage';
import { useClipboard } from '../../../hooks/useClipboard';
import { formatMessageTime } from '../../../lib/dateFormat';
import { cn } from '../../../lib/cn';
import type { Message } from '../../../types/message.types';

const EDIT_WINDOW_MS = 15 * 60 * 1000;
const RECALL_WINDOW_MS = 60 * 60 * 1000;

interface MessageBubbleProps {
  message: Message;
  showAvatar?: boolean;
  isHighlighted?: boolean;
  onJumpToMessage?: (messageId: string) => void;
  replyTargetMessage?: Message;
  conversationType?: 'direct' | 'group';
  myRole?: 'owner' | 'admin' | 'member';
}

export const MessageBubble: React.FC<MessageBubbleProps> = ({
  message,
  showAvatar = true,
  isHighlighted = false,
  onJumpToMessage,
  replyTargetMessage,
  conversationType = 'direct',
  myRole = 'member',
}) => {
  const currentUserId = useAuthStore((s) => s.user?.id);
  const isMe = message.senderId === currentUserId;

  const setReplyingToMessage = useDraftStore((s) => s.setReplyingToMessage);
  const openThread = useUiStore((s) => s.openThread);

  const { mutate: editMessage, isPending: isSavingEdit } = useEditMessage(message.conversationId);
  const { mutate: toggleReaction } = useReaction(message.conversationId);
  const { mutate: translateMessage } = useTranslate(message.conversationId);
  const { mutate: deleteMessage } = useDeleteMessage(message.conversationId);
  const { copy } = useClipboard();

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isForwardOpen, setIsForwardOpen] = useState(false);
  const [menuCoords, setMenuCoords] = useState<{ top: number; left: number; align?: 'left' | 'right' } | null>(null);
  const [isInlineEditing, setIsInlineEditing] = useState(false);
  const [editDraft, setEditDraft] = useState(message.content);
  const editInputRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    if (isInlineEditing) {
      setEditDraft(message.content);
      editInputRef.current?.focus();
    }
  }, [isInlineEditing, message.content]);

  const createdAtMs = new Date(message.createdAt).getTime();
  const isValidTimestamp = !Number.isNaN(createdAtMs);
  const ageMs = isValidTimestamp ? Date.now() - createdAtMs : 0;

  const canEdit =
    isMe &&
    !message.isRecalled &&
    'text' === message.type &&
    ageMs <= EDIT_WINDOW_MS;

  const isGroupModerator =
    'group' === conversationType && ('owner' === myRole || 'admin' === myRole);
  const canRecallForAll =
    !message.isRecalled && (isGroupModerator || (isMe && ageMs <= RECALL_WINDOW_MS));

  const handleSaveInlineEdit = () => {
    const trimmed = editDraft.trim();
    if (!trimmed || trimmed === message.content) {
      setIsInlineEditing(false);
      return;
    }
    editMessage(
      { messageId: message.id, content: trimmed },
      { onSuccess: () => setIsInlineEditing(false) },
    );
  };

  const handleEditKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ('Enter' === e.key && !e.shiftKey) {
      e.preventDefault();
      handleSaveInlineEdit();
    } else if ('Escape' === e.key) {
      e.preventDefault();
      setIsInlineEditing(false);
    }
  };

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

  if ('system' === message.type) {
    return (
      <div
        data-message-id={message.id}
        className="flex w-full justify-center px-4 py-1.5 select-none"
      >
        <span className="rounded-full bg-slate-100 px-3 py-1 text-[11px] font-medium text-slate-500 dark:bg-slate-800/80 dark:text-slate-400 text-center max-w-md">
          {message.content}
        </span>
      </div>
    );
  }

  const myReactionEmojis = (message.reactions ?? [])
    .filter((r) => Boolean(currentUserId && r.userIds?.includes(currentUserId)) || r.reactedByMe)
    .map((r) => r.emoji);

  return (
    <div
      data-message-id={message.id}
      onContextMenu={handleContextMenu}
      className={cn(
        'group relative flex w-full gap-2 px-4 py-1 transition-all duration-300 select-text',
        isMe ? 'justify-end' : 'justify-start',
        isHighlighted && 'bg-primary-50/90 dark:bg-primary-950/50 ring-2 ring-primary-400/70 rounded-xl',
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
        {!message.isRecalled && (
          <HoverActions
            isMe={isMe}
            myReactions={myReactionEmojis}
            onQuickReaction={(emoji) => toggleReaction({ messageId: message.id, emoji })}
            onOpenMenu={handleOpenMenu}
          />
        )}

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
          {/* Forwarded Label */}
          {message.forwardedFrom && !message.isRecalled && (
            <div
              className={cn(
                'mb-1 flex items-center gap-1 text-[11px] italic',
                isMe ? 'text-primary-100' : 'text-slate-500 dark:text-slate-400',
              )}
            >
              <Forward className="h-3 w-3 shrink-0" />
              <span>
                Đã chuyển tiếp từ {message.forwardedFrom.senderName || 'cuộc trò chuyện khác'}
              </span>
            </div>
          )}

          {/* Reply-To Preview Link */}
          {message.replyTo && (
            <button
              type="button"
              onClick={() => message.replyTo && onJumpToMessage?.(message.replyTo.id)}
              title="Nhảy tới tin nhắn gốc"
              className={cn(
                'mb-1.5 block w-full rounded-lg border-l-2 p-1.5 text-left text-xs transition-opacity hover:opacity-85 cursor-pointer',
                isMe
                  ? 'border-white/80 bg-white/10 text-white/90'
                  : 'border-primary-500 bg-slate-200/50 dark:bg-slate-700/50 text-slate-700 dark:text-slate-300',
              )}
            >
              {(replyTargetMessage?.senderName || message.replyTo.senderName) && (
                <span className="font-semibold">
                  {replyTargetMessage?.senderName || message.replyTo.senderName}
                </span>
              )}
              <p className="truncate text-[11px]">
                {replyTargetMessage?.content || message.replyTo.content || 'Tin nhắn gốc'}
              </p>
            </button>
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

          {/* Text Content / Inline Edit */}
          {isInlineEditing ? (
            <div className="space-y-1.5 min-w-[200px]">
              <textarea
                ref={editInputRef}
                value={editDraft}
                onChange={(e) => setEditDraft(e.target.value)}
                onKeyDown={handleEditKeyDown}
                rows={2}
                aria-label="Nội dung chỉnh sửa tin nhắn"
                className="w-full resize-none rounded-lg border border-white/30 bg-white/95 px-2.5 py-1.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-400 dark:bg-slate-900 dark:text-slate-100"
              />
              <div className="flex items-center justify-end gap-1.5 text-[11px]">
                <button
                  type="button"
                  onClick={() => setIsInlineEditing(false)}
                  disabled={isSavingEdit}
                  className="inline-flex items-center gap-0.5 rounded-md bg-black/15 px-2 py-0.5 hover:bg-black/25"
                >
                  <X className="h-3 w-3" />
                  <span>Hủy (Esc)</span>
                </button>
                <button
                  type="button"
                  onClick={handleSaveInlineEdit}
                  disabled={isSavingEdit}
                  className="inline-flex items-center gap-0.5 rounded-md bg-amber-500 px-2 py-0.5 font-medium text-white hover:bg-amber-600"
                >
                  <Check className="h-3 w-3" />
                  <span>Lưu (Enter)</span>
                </button>
              </div>
            </div>
          ) : (
            (message.isRecalled || message.content) && (
              <p className={cn('whitespace-pre-wrap break-words leading-relaxed', message.isRecalled && 'italic opacity-70')}>
                {message.isRecalled ? 'Tin nhắn đã được thu hồi' : message.content}
              </p>
            )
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
            {message.isEdited && !message.isRecalled && (
              <span className="italic mr-0.5">(đã chỉnh sửa)</span>
            )}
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
        onQuickReaction={!message.isRecalled ? (emoji) => toggleReaction({ messageId: message.id, emoji }) : undefined}
        onReply={!message.isRecalled ? () => setReplyingToMessage(message) : undefined}
        onForward={!message.isRecalled ? () => setIsForwardOpen(true) : undefined}
        onEdit={canEdit ? () => setIsInlineEditing(true) : undefined}
        onReplyInThread={!message.isRecalled ? () => openThread(message.id) : undefined}
        onTranslate={!message.isRecalled ? () => translateMessage({ messageId: message.id, targetLang: 'vi' }) : undefined}
        onDeleteForMe={() => deleteMessage({ messageId: message.id, scope: 'me' })}
        onRecallForAll={
          canRecallForAll ? () => deleteMessage({ messageId: message.id, scope: 'all' }) : undefined
        }
      />

      <ForwardMessageModal
        isOpen={isForwardOpen}
        onClose={() => setIsForwardOpen(false)}
        message={message}
      />
    </div>
  );
};

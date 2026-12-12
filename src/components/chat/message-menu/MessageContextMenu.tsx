import React from 'react';
import { Copy, Edit3, CornerDownRight, Forward, Languages, Reply, Trash2, RotateCcw, Info } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Popover } from '../../ui';

interface MessageContextMenuProps {
  isOpen: boolean;
  onClose: () => void;
  coords: { top: number; left: number; align?: 'left' | 'right' } | null;
  isMe?: boolean;
  onCopy: () => void;
  onQuickReaction?: (emoji: string) => void;
  onReply?: () => void;
  onForward?: () => void;
  onEdit?: () => void;
  onReplyInThread?: () => void;
  onTranslate?: () => void;
  onDeleteForMe?: () => void;
  onRecallForAll?: () => void;
  onInfo?: () => void;
}

const CONTEXT_QUICK_EMOJIS = ['👍', '❤️', '😂', '😮', '😢', '🙏'];

export const MessageContextMenu: React.FC<MessageContextMenuProps> = ({
  isOpen,
  onClose,
  coords,
  isMe = false,
  onCopy,
  onQuickReaction,
  onReply,
  onForward,
  onEdit,
  onReplyInThread,
  onTranslate,
  onDeleteForMe,
  onRecallForAll,
  onInfo,
}) => {
  const { t } = useTranslation();

  const handleAction = (callback?: () => void) => {
    onClose();
    callback?.();
  };

  return (
    <Popover isOpen={isOpen} onClose={onClose} coords={coords} className="w-52 py-1">
      <div className="flex flex-col text-xs font-medium">
        {onQuickReaction && (
          <>
            <div className="flex items-center justify-between px-2 py-1.5">
              {CONTEXT_QUICK_EMOJIS.map((emoji) => (
                <button
                  key={emoji}
                  type="button"
                  onClick={() => handleAction(() => onQuickReaction(emoji))}
                  className="flex h-7 w-7 items-center justify-center rounded-full text-sm hover:scale-125 hover:bg-slate-100 dark:hover:bg-slate-800 transition-transform cursor-pointer"
                >
                  {emoji}
                </button>
              ))}
            </div>
            <div className="h-px bg-slate-100 dark:bg-slate-800 my-1" />
          </>
        )}
        <button
          onClick={() => handleAction(onCopy)}
          className="flex items-center gap-2.5 px-3 py-2 text-left hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md transition-colors"
        >
          <Copy className="h-4 w-4 text-slate-500" />
          <span>{t('chat.copy', 'Sao chép')}</span>
        </button>

        {onReply && (
          <button
            type="button"
            onClick={() => handleAction(onReply)}
            className="flex items-center gap-2.5 px-3 py-2 text-left hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md transition-colors"
          >
            <Reply className="h-4 w-4 text-primary-500" />
            <span>{t('chat.reply', 'Trả lời')}</span>
          </button>
        )}

        {onReplyInThread && (
          <button
            type="button"
            onClick={() => handleAction(onReplyInThread)}
            className="flex items-center gap-2.5 px-3 py-2 text-left hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md transition-colors"
          >
            <CornerDownRight className="h-4 w-4 text-primary-500" />
            <span>{t('chat.replyInThread', 'Trả lời trong luồng')}</span>
          </button>
        )}

        {onForward && (
          <button
            type="button"
            onClick={() => handleAction(onForward)}
            className="flex items-center gap-2.5 px-3 py-2 text-left hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md transition-colors"
          >
            <Forward className="h-4 w-4 text-emerald-500" />
            <span>{t('chat.forward', 'Chuyển tiếp')}</span>
          </button>
        )}

        {onTranslate && (
          <button
            onClick={() => handleAction(onTranslate)}
            className="flex items-center gap-2.5 px-3 py-2 text-left hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md transition-colors"
          >
            <Languages className="h-4 w-4 text-indigo-500" />
            <span>{t('chat.translate', 'Dịch tin nhắn')}</span>
          </button>
        )}

        {isMe && onEdit && (
          <button
            onClick={() => handleAction(onEdit)}
            className="flex items-center gap-2.5 px-3 py-2 text-left hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md transition-colors"
          >
            <Edit3 className="h-4 w-4 text-amber-500" />
            <span>{t('chat.edit', 'Chỉnh sửa')}</span>
          </button>
        )}

        {onInfo && (
          <button
            onClick={() => handleAction(onInfo)}
            className="flex items-center gap-2.5 px-3 py-2 text-left hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md transition-colors"
          >
            <Info className="h-4 w-4 text-slate-500" />
            <span>{t('chat.info', 'Thông tin')}</span>
          </button>
        )}

        {(onDeleteForMe || onRecallForAll) && (
          <>
            <div className="h-px bg-slate-100 dark:bg-slate-800 my-1" />
            {onRecallForAll && (
              <button
                type="button"
                onClick={() => handleAction(onRecallForAll)}
                className="flex items-center gap-2.5 px-3 py-2 text-left text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-md transition-colors"
              >
                <RotateCcw className="h-4 w-4" />
                <span>{t('chat.recallForAll', 'Thu hồi với mọi người')}</span>
              </button>
            )}
            {onDeleteForMe && (
              <button
                type="button"
                onClick={() => handleAction(onDeleteForMe)}
                className="flex items-center gap-2.5 px-3 py-2 text-left text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-md transition-colors"
              >
                <Trash2 className="h-4 w-4" />
                <span>{t('chat.deleteForMe', 'Xóa phía tôi')}</span>
              </button>
            )}
          </>
        )}
      </div>
    </Popover>
  );
};

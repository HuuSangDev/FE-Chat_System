import React from 'react';
import { Copy, Edit3, CornerDownRight, Languages, Trash2, Info } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Popover } from '../../ui';

interface MessageContextMenuProps {
  isOpen: boolean;
  onClose: () => void;
  coords: { top: number; left: number; align?: 'left' | 'right' } | null;
  isMe?: boolean;
  onCopy: () => void;
  onEdit?: () => void;
  onReplyInThread?: () => void;
  onTranslate?: () => void;
  onDelete?: () => void;
  onInfo?: () => void;
}

export const MessageContextMenu: React.FC<MessageContextMenuProps> = ({
  isOpen,
  onClose,
  coords,
  isMe = false,
  onCopy,
  onEdit,
  onReplyInThread,
  onTranslate,
  onDelete,
  onInfo,
}) => {
  const { t } = useTranslation();

  const handleAction = (callback?: () => void) => {
    onClose();
    callback?.();
  };

  return (
    <Popover isOpen={isOpen} onClose={onClose} coords={coords} className="w-48 py-1">
      <div className="flex flex-col text-xs font-medium">
        <button
          onClick={() => handleAction(onCopy)}
          className="flex items-center gap-2.5 px-3 py-2 text-left hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md transition-colors"
        >
          <Copy className="h-4 w-4 text-slate-500" />
          <span>{t('chat.copy', 'Sao chép')}</span>
        </button>

        {onReplyInThread && (
          <button
            onClick={() => handleAction(onReplyInThread)}
            className="flex items-center gap-2.5 px-3 py-2 text-left hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md transition-colors"
          >
            <CornerDownRight className="h-4 w-4 text-primary-500" />
            <span>{t('chat.replyInThread', 'Trả lời trong luồng')}</span>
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

        {isMe && onDelete && (
          <>
            <div className="h-px bg-slate-100 dark:bg-slate-800 my-1" />
            <button
              onClick={() => handleAction(onDelete)}
              className="flex items-center gap-2.5 px-3 py-2 text-left text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-md transition-colors"
            >
              <Trash2 className="h-4 w-4" />
              <span>{t('chat.delete', 'Xóa tin nhắn')}</span>
            </button>
          </>
        )}
      </div>
    </Popover>
  );
};

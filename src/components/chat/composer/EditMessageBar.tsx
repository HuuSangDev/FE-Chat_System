import React from 'react';
import { Edit3, X, Check } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '../../ui';
import type { Message } from '../../../types/message.types';

interface EditMessageBarProps {
  message: Message | null;
  onCancel: () => void;
  onConfirm: () => void;
}

export const EditMessageBar: React.FC<EditMessageBarProps> = ({
  message,
  onCancel,
  onConfirm,
}) => {
  const { t } = useTranslation();

  if (!message) return null;

  return (
    <div className="flex items-center justify-between border-t border-slate-200 bg-amber-50/80 px-4 py-2 dark:border-slate-800 dark:bg-amber-950/20 text-xs animate-in slide-in-from-bottom-2">
      <div className="flex items-center gap-2 overflow-hidden">
        <Edit3 className="h-4 w-4 text-amber-600 dark:text-amber-400 shrink-0" />
        <div className="flex flex-col overflow-hidden">
          <span className="font-semibold text-amber-800 dark:text-amber-300">
            {t('chat.editMessage', 'Chỉnh sửa tin nhắn')}
          </span>
          <span className="truncate text-slate-600 dark:text-slate-400">
            {message.content}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-1 shrink-0 ml-3">
        <Button
          variant="ghost"
          size="icon"
          onClick={onCancel}
          className="h-7 w-7 rounded-full text-slate-500 hover:text-slate-800 dark:text-slate-400"
          title={t('chat.cancelEdit', 'Hủy')}
        >
          <X className="h-4 w-4" />
        </Button>
        <Button
          variant="primary"
          size="icon"
          onClick={onConfirm}
          className="h-7 w-7 rounded-full bg-amber-600 hover:bg-amber-700"
          title={t('chat.saveEdit', 'Lưu')}
        >
          <Check className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
};

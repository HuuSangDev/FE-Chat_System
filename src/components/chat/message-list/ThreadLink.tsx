import React from 'react';
import { CornerDownRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface ThreadLinkProps {
  count: number;
  onClick: () => void;
}

export const ThreadLink: React.FC<ThreadLinkProps> = ({ count, onClick }) => {
  const { t } = useTranslation();

  if (count <= 0) return null;

  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      className="inline-flex items-center gap-1.5 mt-1 text-xs font-semibold text-primary-600 hover:text-primary-700 dark:text-primary-400 dark:hover:text-primary-300 transition-colors"
    >
      <CornerDownRight className="h-3.5 w-3.5" />
      <span>{t('chat.viewReplies', { count, defaultValue: `Xem ${count} trả lời` })}</span>
    </button>
  );
};

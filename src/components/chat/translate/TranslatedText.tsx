import React from 'react';
import { Languages } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { MessageTranslation } from '../../../types/message.types';

interface TranslatedTextProps {
  translation?: MessageTranslation;
}

export const TranslatedText: React.FC<TranslatedTextProps> = ({ translation }) => {
  const { t } = useTranslation();

  if (!translation?.isTranslated) return null;

  return (
    <div className="mt-1.5 pt-1.5 border-t border-slate-200/50 dark:border-slate-700/50 flex flex-col gap-0.5">
      <div className="flex items-center gap-1 text-[10px] font-semibold text-primary-500 uppercase tracking-wider">
        <Languages className="h-3 w-3" />
        <span>{t('chat.translatedLabel', 'Bản dịch (Text Translated)')}</span>
      </div>
      <p className="text-xs italic text-slate-700 dark:text-slate-300">
        {translation.translatedText}
      </p>
    </div>
  );
};

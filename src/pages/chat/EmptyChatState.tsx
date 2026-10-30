import React from 'react';
import { MessageSquareDashed } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export const EmptyChatState: React.FC = () => {
  const { t } = useTranslation();

  return (
    <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center select-none bg-slate-50/50 dark:bg-slate-950/50">
      <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-primary-50 text-primary-600 dark:bg-primary-950/60 dark:text-primary-400 mb-4 shadow-sm">
        <MessageSquareDashed className="h-10 w-10 stroke-[1.5]" />
      </div>
      <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100">
        {t('chat.selectConversation', 'Chọn một cuộc trò chuyện để bắt đầu')}
      </h3>
      <p className="mt-1 text-xs text-slate-400 max-w-sm">
        Kết nối với bạn bè, đồng nghiệp hoặc tạo nhóm trao đổi trực tiếp trong thời gian thực.
      </p>
    </div>
  );
};

export default EmptyChatState;

import React, { useRef } from 'react';
import { Image, Video, FileText } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Popover } from '../../ui';

interface AttachMenuProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectFile: (file: File) => void;
  buttonRef: React.RefObject<HTMLButtonElement | null>;
}

export const AttachMenu: React.FC<AttachMenuProps> = ({
  isOpen,
  onClose,
  onSelectFile,
  buttonRef,
}) => {
  const { t } = useTranslation();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const currentAcceptRef = useRef<string>('*');

  const handleTriggerInput = (accept: string) => {
    currentAcceptRef.current = accept;
    if (fileInputRef.current) {
      fileInputRef.current.accept = accept;
      fileInputRef.current.click();
    }
    onClose();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onSelectFile(file);
    }
    e.target.value = '';
  };

  const rect = buttonRef.current?.getBoundingClientRect();
  const coords = rect
    ? {
        top: rect.top - 160,
        left: rect.left,
      }
    : null;

  return (
    <>
      <input
        ref={fileInputRef}
        type="file"
        className="hidden"
        onChange={handleFileChange}
      />

      <Popover isOpen={isOpen} onClose={onClose} coords={coords} className="w-48 p-1">
        <div className="flex flex-col text-xs font-medium">
          <button
            onClick={() => handleTriggerInput('image/*')}
            className="flex items-center gap-2.5 px-3 py-2 text-left hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md transition-colors"
          >
            <Image className="h-4 w-4 text-emerald-500" />
            <span>{t('chat.photo', 'Hình ảnh')}</span>
          </button>

          <button
            onClick={() => handleTriggerInput('video/*')}
            className="flex items-center gap-2.5 px-3 py-2 text-left hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md transition-colors"
          >
            <Video className="h-4 w-4 text-indigo-500" />
            <span>{t('chat.video', 'Video')}</span>
          </button>

          <button
            onClick={() =>
              handleTriggerInput(
                '.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.zip,.rar',
              )
            }
            className="flex items-center gap-2.5 px-3 py-2 text-left hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md transition-colors"
          >
            <FileText className="h-4 w-4 text-amber-500" />
            <span>{t('chat.document', 'Tài liệu & Tệp')}</span>
          </button>
        </div>
      </Popover>
    </>
  );
};

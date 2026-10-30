import React from 'react';
import { FileText, Download } from 'lucide-react';
import { formatFileSize } from '../../../lib/dateFormat';
import type { Attachment } from '../../../types/message.types';

interface DocumentCardProps {
  attachment: Attachment;
}

export const DocumentCard: React.FC<DocumentCardProps> = ({ attachment }) => {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-slate-200/80 bg-white/90 p-3 shadow-xs dark:border-slate-800 dark:bg-slate-900/90 max-w-sm">
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-primary-100 text-primary-600 dark:bg-primary-950 dark:text-primary-400">
        <FileText className="h-6 w-6" />
      </div>

      <div className="flex flex-1 flex-col overflow-hidden">
        <span className="font-semibold text-xs text-slate-800 dark:text-slate-100 truncate">
          {attachment.fileName}
        </span>
        <span className="text-[11px] text-slate-400">
          {formatFileSize(attachment.fileSize)}
        </span>
      </div>

      <a
        href={attachment.url}
        download={attachment.fileName}
        target="_blank"
        rel="noopener noreferrer"
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600 hover:bg-primary-50 hover:text-primary-600 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-primary-950/60 dark:hover:text-primary-400 transition-colors"
        title="Tải xuống tệp"
      >
        <Download className="h-4 w-4" />
      </a>
    </div>
  );
};

import React from 'react';
import { formatDateSeparator } from '../../../lib/dateFormat';

interface DateSeparatorProps {
  date: string | Date;
}

export const DateSeparator: React.FC<DateSeparatorProps> = ({ date }) => {
  return (
    <div className="flex items-center justify-center my-4 select-none">
      <span className="rounded-full bg-slate-200/80 px-3 py-1 text-[11px] font-semibold text-slate-600 shadow-sm dark:bg-slate-800 dark:text-slate-300">
        {formatDateSeparator(date)}
      </span>
    </div>
  );
};

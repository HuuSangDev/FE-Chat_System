import React from 'react';
import { MoreHorizontal } from 'lucide-react';
import { cn } from '../../../lib/cn';

interface HoverActionsProps {
  onQuickReaction: (emoji: string) => void;
  onOpenMenu: (e: React.MouseEvent<HTMLButtonElement>) => void;
  isMe?: boolean;
}

const QUICK_EMOJIS = ['👍', '❤️', '😂', '😮', '😢'];

export const HoverActions: React.FC<HoverActionsProps> = ({
  onQuickReaction,
  onOpenMenu,
  isMe = false,
}) => {
  return (
    <div
      className={cn(
        'absolute -top-3 z-20 hidden group-hover:flex items-center gap-0.5 rounded-full border border-slate-200 bg-white px-1.5 py-0.5 shadow-md dark:border-slate-700 dark:bg-slate-800 animate-in fade-in-0 duration-150',
        isMe ? 'right-2' : 'left-2',
      )}
    >
      {QUICK_EMOJIS.map((emoji) => (
        <button
          key={emoji}
          onClick={(e) => {
            e.stopPropagation();
            onQuickReaction(emoji);
          }}
          className="rounded-full p-1 text-xs hover:scale-125 transition-transform"
        >
          {emoji}
        </button>
      ))}

      <div className="h-3 w-px bg-slate-200 dark:bg-slate-700 mx-0.5" />

      <button
        onClick={(e) => {
          e.stopPropagation();
          onOpenMenu(e);
        }}
        className="rounded-full p-1 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700"
        title="Thao tác khác"
      >
        <MoreHorizontal className="h-3.5 w-3.5" />
      </button>
    </div>
  );
};

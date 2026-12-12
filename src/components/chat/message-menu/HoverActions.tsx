import React, { useRef, useState } from 'react';
import { MoreHorizontal, SmilePlus } from 'lucide-react';
import { EmojiPicker } from '../composer/EmojiPicker';
import { cn } from '../../../lib/cn';

interface HoverActionsProps {
  onQuickReaction: (emoji: string) => void;
  onOpenMenu: (e: React.MouseEvent<HTMLButtonElement>) => void;
  isMe?: boolean;
  myReactions?: string[];
}

const QUICK_EMOJIS = ['👍', '❤️', '😂', '😮', '😢'];

export const HoverActions: React.FC<HoverActionsProps> = ({
  onQuickReaction,
  onOpenMenu,
  isMe = false,
  myReactions = [],
}) => {
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const pickerBtnRef = useRef<HTMLButtonElement>(null);

  return (
    <div
      className={cn(
        'absolute -top-3 z-20 items-center gap-0.5 rounded-full border border-slate-200 bg-white px-1.5 py-0.5 shadow-md dark:border-slate-700 dark:bg-slate-800 animate-in fade-in-0 duration-150',
        isPickerOpen ? 'flex' : 'hidden group-hover:flex',
        isMe ? 'right-2' : 'left-2',
      )}
    >
      {QUICK_EMOJIS.map((emoji) => {
        const active = myReactions.includes(emoji);
        return (
          <button
            key={emoji}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onQuickReaction(emoji);
            }}
            className={cn(
              'rounded-full p-1 text-xs hover:scale-125 transition-transform cursor-pointer',
              active && 'bg-primary-100 dark:bg-primary-900/60',
            )}
          >
            {emoji}
          </button>
        );
      })}

      <button
        ref={pickerBtnRef}
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setIsPickerOpen((prev) => !prev);
        }}
        className="rounded-full p-1 text-slate-500 hover:text-primary-600 dark:hover:text-primary-400 hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer"
        title="Chọn biểu tượng khác"
        aria-label="Chọn biểu tượng cảm xúc"
      >
        <SmilePlus className="h-3.5 w-3.5" />
      </button>

      <div className="h-3 w-px bg-slate-200 dark:bg-slate-700 mx-0.5" />

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onOpenMenu(e);
        }}
        className="rounded-full p-1 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer"
        title="Thao tác khác"
      >
        <MoreHorizontal className="h-3.5 w-3.5" />
      </button>

      <EmojiPicker
        isOpen={isPickerOpen}
        onClose={() => setIsPickerOpen(false)}
        onSelectEmoji={(emoji) => onQuickReaction(emoji)}
        anchorRef={pickerBtnRef}
      />
    </div>
  );
};

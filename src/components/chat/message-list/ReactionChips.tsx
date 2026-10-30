import React from 'react';
import { cn } from '../../../lib/cn';
import type { Reaction } from '../../../types/message.types';

interface ReactionChipsProps {
  reactions?: Reaction[];
  onToggleReaction: (emoji: string) => void;
  className?: string;
}

export const ReactionChips: React.FC<ReactionChipsProps> = ({
  reactions = [],
  onToggleReaction,
  className,
}) => {
  if (reactions.length === 0) return null;

  return (
    <div className={cn('flex flex-wrap items-center gap-1 mt-1 select-none', className)}>
      {reactions.map((r) => (
        <button
          key={r.emoji}
          onClick={(e) => {
            e.stopPropagation();
            onToggleReaction(r.emoji);
          }}
          className={cn(
            'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs transition-all border shadow-2xs',
            r.reactedByMe
              ? 'border-primary-500 bg-primary-50 text-primary-700 dark:bg-primary-950/60 dark:text-primary-300 font-semibold'
              : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300',
          )}
        >
          <span>{r.emoji}</span>
          <span className="text-[10px]">{r.count}</span>
        </button>
      ))}
    </div>
  );
};

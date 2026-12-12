import React from 'react';
import { cn } from '../../../lib/cn';
import { useAuthStore } from '../../../stores/authStore';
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
  const currentUserId = useAuthStore((s) => s.user?.id);

  if (0 === reactions.length) return null;

  return (
    <div className={cn('flex flex-wrap items-center gap-1 mt-1 select-none', className)}>
      {reactions.map((r) => {
        const isReactedByMe = Boolean(currentUserId && r.userIds?.includes(currentUserId)) || r.reactedByMe;

        return (
          <button
            key={r.emoji}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleReaction(r.emoji);
            }}
            title={`${r.count} lượt thả cảm xúc`}
            className={cn(
              'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs transition-all border shadow-2xs cursor-pointer',
              isReactedByMe
                ? 'border-primary-500 bg-primary-50 text-primary-700 dark:bg-primary-950/60 dark:text-primary-300 font-semibold'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300',
            )}
          >
            <span>{r.emoji}</span>
            <span className="text-[10px]">{r.count}</span>
          </button>
        );
      })}
    </div>
  );
};

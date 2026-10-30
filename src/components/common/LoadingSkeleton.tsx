import React from 'react';
import { cn } from '../../lib/cn';

interface LoadingSkeletonProps {
  className?: string;
  count?: number;
  type?: 'conversation' | 'message' | 'generic';
}

export const LoadingSkeleton: React.FC<LoadingSkeletonProps> = ({
  className,
  count = 3,
  type = 'generic',
}) => {
  const items = Array.from({ length: count });

  if (type === 'conversation') {
    return (
      <div className="space-y-3 p-3">
        {items.map((_, i) => (
          <div key={i} className="flex items-center gap-3 animate-pulse">
            <div className="h-12 w-12 rounded-full bg-slate-200 dark:bg-slate-800 shrink-0" />
            <div className="flex-1 space-y-2">
              <div className="flex justify-between">
                <div className="h-4 w-28 bg-slate-200 dark:bg-slate-800 rounded" />
                <div className="h-3 w-10 bg-slate-200 dark:bg-slate-800 rounded" />
              </div>
              <div className="h-3 w-44 bg-slate-200 dark:bg-slate-800 rounded" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (type === 'message') {
    return (
      <div className="space-y-4 p-4">
        {items.map((_, i) => {
          const isMe = i % 2 === 1;
          return (
            <div
              key={i}
              className={cn(
                'flex items-end gap-2 animate-pulse',
                isMe ? 'justify-end' : 'justify-start',
              )}
            >
              {!isMe && <div className="h-8 w-8 rounded-full bg-slate-200 dark:bg-slate-800 shrink-0" />}
              <div
                className={cn(
                  'h-12 rounded-2xl bg-slate-200 dark:bg-slate-800',
                  isMe ? 'w-48 rounded-br-none' : 'w-56 rounded-bl-none',
                )}
              />
            </div>
          );
        })}
      </div>
    );
  }

  return (
    <div className={cn('animate-pulse space-y-2', className)}>
      {items.map((_, i) => (
        <div key={i} className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-full" />
      ))}
    </div>
  );
};

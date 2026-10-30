import React from 'react';
import { cn } from '../../lib/cn';
import type { UserStatus } from '../../types/user.types';

interface PresenceDotProps {
  status: UserStatus;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  withPing?: boolean;
}

export const PresenceDot: React.FC<PresenceDotProps> = ({
  status,
  size = 'md',
  className,
  withPing = false,
}) => {
  const sizeClasses = {
    sm: 'h-2 w-2',
    md: 'h-2.5 w-2.5',
    lg: 'h-3.5 w-3.5',
  };

  const statusColors: Record<UserStatus, string> = {
    online: 'bg-emerald-500',
    away: 'bg-amber-500',
    busy: 'bg-rose-500',
    offline: 'bg-slate-400',
  };

  return (
    <span className={cn('relative inline-flex shrink-0 items-center justify-center', className)}>
      {withPing && status === 'online' && (
        <span
          className={cn(
            'absolute inline-flex h-full w-full animate-ping rounded-full opacity-75',
            statusColors[status],
          )}
        />
      )}
      <span className={cn('relative inline-flex rounded-full', statusColors[status], sizeClasses[size])} />
    </span>
  );
};

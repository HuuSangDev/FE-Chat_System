import React from 'react';
import { cn } from '../../lib/cn';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'success' | 'outline';
  count?: number;
  maxCount?: number;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  className,
  variant = 'primary',
  count,
  maxCount = 99,
  ...props
}) => {
  const variantClasses = {
    primary: 'bg-primary-600 text-white',
    secondary: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
    danger: 'bg-rose-500 text-white',
    success: 'bg-emerald-500 text-white',
    outline: 'border border-slate-300 text-slate-700 dark:border-slate-700 dark:text-slate-300',
  };

  const displayText =
    count !== undefined ? (count > maxCount ? `${maxCount}+` : count) : children;

  return (
    <span
      className={cn(
        'inline-flex items-center justify-center rounded-full text-xs font-semibold px-1.5 py-0.5 leading-none shrink-0',
        variantClasses[variant],
        className,
      )}
      {...props}
    >
      {displayText}
    </span>
  );
};

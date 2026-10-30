import React, { useRef, useEffect } from 'react';
import { cn } from '../../lib/cn';

export interface PopoverProps {
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
  className?: string;
  coords?: { top: number; left: number; align?: 'left' | 'right' } | null;
}

export const Popover: React.FC<PopoverProps> = ({
  isOpen,
  onClose,
  children,
  className,
  coords,
}) => {
  const popoverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(event.target as Node)) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const style: React.CSSProperties = coords
    ? {
        position: 'fixed',
        top: `${coords.top}px`,
        left: coords.align === 'right' ? undefined : `${coords.left}px`,
        right: coords.align === 'right' ? `${window.innerWidth - coords.left}px` : undefined,
      }
    : {};

  return (
    <div
      ref={popoverRef}
      style={style}
      className={cn(
        'z-50 min-w-[160px] rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl',
        'dark:border-slate-800 dark:bg-slate-900 text-slate-800 dark:text-slate-100',
        'animate-in fade-in-0 zoom-in-95',
        className,
      )}
    >
      {children}
    </div>
  );
};

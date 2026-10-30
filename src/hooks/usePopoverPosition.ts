import { useState, useCallback, useRef } from 'react';

export interface PopoverCoords {
  top: number;
  left: number;
  align: 'left' | 'right';
  placement: 'top' | 'bottom';
}

export function usePopoverPosition() {
  const [coords, setCoords] = useState<PopoverCoords | null>(null);
  const targetRef = useRef<HTMLElement | null>(null);

  const calculatePosition = useCallback((targetEl: HTMLElement, isOutgoing: boolean) => {
    targetRef.current = targetEl;
    const rect = targetEl.getBoundingClientRect();
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;

    const align: 'left' | 'right' = isOutgoing || rect.right + 200 > viewportWidth ? 'right' : 'left';
    const placement: 'top' | 'bottom' = rect.bottom + 250 > viewportHeight ? 'top' : 'bottom';

    const left = align === 'right' ? rect.right : rect.left;
    const top = placement === 'top' ? rect.top - 8 : rect.bottom + 8;

    setCoords({ top, left, align, placement });
  }, []);

  const close = useCallback(() => {
    setCoords(null);
  }, []);

  return { coords, calculatePosition, close };
}

import React from 'react';
import { Popover } from '../../ui';

interface StickerPanelProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectSticker: (stickerUrl: string) => void;
  anchorRef: React.RefObject<HTMLButtonElement | null>;
}

const SAMPLE_STICKERS = [
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=128&q=80',
  'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=128&q=80',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=128&q=80',
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=128&q=80',
];

export const StickerPanel: React.FC<StickerPanelProps> = ({
  isOpen,
  onClose,
  onSelectSticker,
  anchorRef,
}) => {
  const rect = anchorRef.current?.getBoundingClientRect();
  const coords = rect
    ? {
        top: Math.max(10, rect.top - 200),
        left: Math.max(10, rect.left - 160),
      }
    : null;

  return (
    <Popover isOpen={isOpen} onClose={onClose} coords={coords} className="w-72 p-3 shadow-2xl">
      <div className="text-xs font-semibold text-slate-500 mb-2">Nhãn dán phổ biến</div>
      <div className="grid grid-cols-4 gap-2">
        {SAMPLE_STICKERS.map((sticker, idx) => (
          <button
            key={idx}
            onClick={() => {
              onSelectSticker(sticker);
              onClose();
            }}
            className="flex h-14 w-14 items-center justify-center rounded-xl overflow-hidden hover:scale-105 transition-transform border border-slate-200 dark:border-slate-800"
          >
            <img src={sticker} alt="Sticker" className="h-full w-full object-cover" />
          </button>
        ))}
      </div>
    </Popover>
  );
};

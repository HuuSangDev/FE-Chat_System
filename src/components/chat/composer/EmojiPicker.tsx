import React from 'react';
import { Popover } from '../../ui';

interface EmojiPickerProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectEmoji: (emoji: string) => void;
  anchorRef: React.RefObject<HTMLButtonElement | null>;
}

const COMMON_EMOJIS = [
  '😀', '😃', '😄', '😁', '😆', '😅', '🤣', '😂', '🙂', '😉',
  '😊', '😇', '🥰', '😍', '🤩', '😘', '😗', '😋', '😛', '😜',
  '🤪', '🤨', '🧐', '🤓', '😎', '🥳', '😏', '😒', '😞', '😔',
  '😟', '😕', '🙁', '😣', '😖', '😫', '😩', '🥺', '😢', '😭',
  '😤', '😠', '😡', '🤬', '🤯', '😳', '🥵', '🥶', '😱', '😨',
  '👍', '👎', '👏', '🙌', '👐', '🤲', '🤝', '🙏', '✌️', '🤞',
  '🤟', '🤘', '🤙', '👈', '👉', '👆', '👇', '☝️', '✋', '🤚',
  '❤️', '🧡', '💛', '💚', '💙', '💜', '🖤', '🤍', '🤎', '💔',
  '🔥', '✨', '🎉', '🎊', '🎈', '🎁', '🏆', '⭐', '🌟', '💯',
];

export const EmojiPicker: React.FC<EmojiPickerProps> = ({
  isOpen,
  onClose,
  onSelectEmoji,
  anchorRef,
}) => {
  const rect = anchorRef.current?.getBoundingClientRect();
  const coords = rect
    ? {
        top: Math.max(10, rect.top - 240),
        left: Math.max(10, rect.left - 120),
      }
    : null;

  return (
    <Popover isOpen={isOpen} onClose={onClose} coords={coords} className="w-64 p-2 shadow-2xl">
      <div className="grid grid-cols-8 gap-1 max-h-52 overflow-y-auto">
        {COMMON_EMOJIS.map((emoji) => (
          <button
            key={emoji}
            onClick={() => {
              onSelectEmoji(emoji);
              onClose();
            }}
            className="flex h-7 w-7 items-center justify-center rounded-md text-base hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            {emoji}
          </button>
        ))}
      </div>
    </Popover>
  );
};

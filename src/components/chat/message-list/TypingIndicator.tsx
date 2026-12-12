import { Avatar } from '../../ui';
import type { TypingUser } from '../../../stores/typingStore';

export type TypingIndicatorProps = {
  /**
   * Users currently typing in the active conversation.
   */
  typingUsers: TypingUser[];
};

export const TypingIndicator = ({ typingUsers }: TypingIndicatorProps) => {
  if (0 === typingUsers.length) {
    return null;
  }

  const label =
    1 === typingUsers.length
      ? `${typingUsers[0]?.userName ?? 'Ai đó'} đang nhập...`
      : `${typingUsers.map((u) => u.userName).join(', ')} đang nhập...`;

  return (
    <div
      className="flex items-end gap-2 px-4 py-1.5 select-none animate-in fade-in-0 duration-150"
      aria-live="polite"
    >
      {/* Avatars of typing users */}
      <div className="flex -space-x-2 shrink-0">
        {typingUsers.slice(0, 3).map((u) => (
          <Avatar
            key={u.userId}
            src={u.userAvatar}
            name={u.userName}
            size="sm"
            className="ring-2 ring-white dark:ring-slate-950"
          />
        ))}
      </div>

      {/* Typing bubble with name + animated dots */}
      <div className="inline-flex items-center gap-2 rounded-2xl rounded-bl-xs bg-slate-100 px-3.5 py-2 text-xs text-slate-600 shadow-2xs dark:bg-slate-800 dark:text-slate-300">
        <span className="font-medium">{label}</span>
        <span className="inline-flex items-center gap-1" aria-hidden="true">
          <span className="h-1.5 w-1.5 rounded-full bg-primary-500 animate-bounce [animation-delay:-0.3s]" />
          <span className="h-1.5 w-1.5 rounded-full bg-primary-500 animate-bounce [animation-delay:-0.15s]" />
          <span className="h-1.5 w-1.5 rounded-full bg-primary-500 animate-bounce" />
        </span>
      </div>
    </div>
  );
};

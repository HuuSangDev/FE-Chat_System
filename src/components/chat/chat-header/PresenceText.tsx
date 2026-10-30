import React from 'react';
import type { UserStatus } from '../../../types/user.types';

interface PresenceTextProps {
  status?: UserStatus;
  typingText?: string | null;
  memberCount?: number;
}

export const PresenceText: React.FC<PresenceTextProps> = ({
  status = 'offline',
  typingText,
  memberCount,
}) => {
  if (typingText) {
    return <span className="text-primary-600 dark:text-primary-400 font-medium animate-pulse">{typingText}</span>;
  }

  if (memberCount !== undefined) {
    return <span>{memberCount} thành viên</span>;
  }

  switch (status) {
    case 'online':
      return <span className="text-emerald-600 dark:text-emerald-400">Đang hoạt động</span>;
    case 'away':
      return <span className="text-amber-500">Vắng mặt</span>;
    case 'busy':
      return <span className="text-rose-500">Bận</span>;
    default:
      return <span className="text-slate-400">Ngoại tuyến</span>;
  }
};

import React from 'react';
import { MessageSquare, Phone } from 'lucide-react';
import { Avatar, Button } from '../ui';
import type { User } from '../../types/user.types';

interface UserListItemProps {
  user: User;
  onStartChat: (user: User) => void;
  onStartCall?: (user: User) => void;
}

export const UserListItem: React.FC<UserListItemProps> = ({
  user,
  onStartChat,
  onStartCall,
}) => {
  return (
    <div className="flex items-center justify-between p-3 border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
      <div className="flex items-center gap-3 overflow-hidden">
        <Avatar src={user.avatarUrl} name={user.name} size="md" status={user.status} showPresence />
        <div className="flex flex-col overflow-hidden">
          <span className="text-sm font-semibold text-slate-800 dark:text-slate-100 truncate">
            {user.name}
          </span>
          <span className="text-xs text-slate-400 truncate">{user.email}</span>
        </div>
      </div>

      <div className="flex items-center gap-1 shrink-0">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => onStartChat(user)}
          title="Nhắn tin"
          className="text-slate-500 hover:text-primary-600"
        >
          <MessageSquare className="h-4 w-4" />
        </Button>
        {onStartCall && (
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onStartCall(user)}
            title="Gọi thoại"
            className="text-slate-500 hover:text-emerald-600"
          >
            <Phone className="h-4 w-4" />
          </Button>
        )}
      </div>
    </div>
  );
};

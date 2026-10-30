import React from 'react';
import { UserPlus, Plus, Search } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAuthStore } from '../../stores/authStore';
import { useSocketStore } from '../../stores/socketStore';
import { Avatar, Button } from '../ui';
import { PresenceDot } from '../common/PresenceDot';

interface SidebarHeaderProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onCreateGroupClick: () => void;
}

export const SidebarHeader: React.FC<SidebarHeaderProps> = ({
  searchQuery,
  onSearchChange,
  onCreateGroupClick,
}) => {
  const { t } = useTranslation();
  const user = useAuthStore((s) => s.user);
  const socketStatus = useSocketStore((s) => s.status);

  return (
    <div className="flex flex-col border-b border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900 gap-3">
      {/* Top User Info & Actions */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <Avatar
            src={user?.avatarUrl}
            name={user?.name ?? 'User'}
            size="md"
            status={user?.status ?? 'online'}
            showPresence
          />
          <div className="flex flex-col overflow-hidden">
            <span className="font-bold text-sm text-slate-800 dark:text-slate-100 truncate">
              {user?.name ?? 'ChatSystem'}
            </span>
            <div className="flex items-center gap-1.5 text-xs text-slate-400">
              <PresenceDot
                status={socketStatus === 'connected' ? 'online' : 'away'}
                size="sm"
                withPing={socketStatus === 'connected'}
              />
              <span className="capitalize">{socketStatus === 'connected' ? 'Đã kết nối' : socketStatus}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            onClick={onCreateGroupClick}
            title="Tạo nhóm mới"
            className="rounded-full text-slate-600 hover:text-primary-600 dark:text-slate-300"
          >
            <UserPlus className="h-4 w-4" />
          </Button>
          <Button
            variant="primary"
            size="icon"
            onClick={onCreateGroupClick}
            title="Cuộc trò chuyện mới"
            className="rounded-full h-8 w-8"
          >
            <Plus className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative flex items-center">
        <Search className="absolute left-3 h-4 w-4 text-slate-400 pointer-events-none" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={t('chat.searchConversation', 'Tìm kiếm cuộc trò chuyện...')}
          className="w-full rounded-xl bg-slate-100 py-1.5 pl-9 pr-3 text-xs text-slate-800 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-500/30 dark:bg-slate-800 dark:text-slate-200 dark:placeholder:text-slate-500"
        />
      </div>
    </div>
  );
};

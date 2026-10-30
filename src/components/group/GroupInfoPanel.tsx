import React from 'react';
import { Bell, LogOut, UserPlus } from 'lucide-react';
import { Avatar, Button } from '../ui';
import { MemberList } from './MemberList';
import { useConversations } from '../../features/conversations/useConversations';

interface GroupInfoPanelProps {
  conversationId?: string;
}

export const GroupInfoPanel: React.FC<GroupInfoPanelProps> = ({ conversationId }) => {
  const { data: conversations } = useConversations();
  const conversation = conversations?.find((c) => c.id === conversationId);

  if (!conversation) {
    return <div className="p-4 text-xs text-slate-400">Không tìm thấy thông tin cuộc trò chuyện</div>;
  }

  return (
    <div className="flex flex-col p-4 space-y-6">
      {/* Top Profile Summary */}
      <div className="flex flex-col items-center text-center">
        <Avatar src={conversation.avatarUrl} name={conversation.title} size="xl" />
        <h3 className="mt-3 font-bold text-base text-slate-800 dark:text-slate-100">
          {conversation.title}
        </h3>
        {conversation.description && (
          <p className="mt-1 text-xs text-slate-500 max-w-xs">{conversation.description}</p>
        )}
      </div>

      {/* Action quick buttons */}
      <div className="flex items-center justify-around border-y border-slate-100 py-3 dark:border-slate-800">
        <button className="flex flex-col items-center gap-1 text-slate-600 dark:text-slate-300 hover:text-primary-600 transition-colors">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800">
            <Bell className="h-4 w-4" />
          </div>
          <span className="text-[11px]">Tắt tin</span>
        </button>

        <button className="flex flex-col items-center gap-1 text-slate-600 dark:text-slate-300 hover:text-primary-600 transition-colors">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800">
            <UserPlus className="h-4 w-4" />
          </div>
          <span className="text-[11px]">Thêm bạn</span>
        </button>
      </div>

      {/* Members list if group */}
      {conversation.type === 'group' && (
        <MemberList members={conversation.participants} />
      )}

      {/* Destructive actions */}
      <div className="space-y-2 pt-4 border-t border-slate-100 dark:border-slate-800">
        <Button variant="ghost" className="w-full justify-start text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40">
          <LogOut className="h-4 w-4 mr-2" />
          <span>Rời khỏi cuộc trò chuyện</span>
        </Button>
      </div>
    </div>
  );
};

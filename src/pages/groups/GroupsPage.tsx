import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import { AppShell } from '../../components/layout/AppShell';
import { CreateGroupModal } from '../../components/group/CreateGroupModal';
import { Button, Avatar } from '../../components/ui';
import { useConversations } from '../../features/conversations/useConversations';
import { useNavigate } from 'react-router-dom';

export const GroupsPage: React.FC = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const navigate = useNavigate();
  const { data: conversations } = useConversations();

  const groups = (conversations ?? []).filter((c) => c.type === 'group');

  return (
    <AppShell>
      <div className="flex h-full w-full flex-col bg-white dark:bg-slate-900 overflow-hidden">
        <header className="flex h-16 items-center justify-between border-b border-slate-200 px-6 dark:border-slate-800">
          <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100">
            Nhóm trò chuyện
          </h2>
          <Button variant="primary" size="sm" onClick={() => setIsModalOpen(true)}>
            <Plus className="h-4 w-4 mr-1.5" />
            <span>Tạo nhóm mới</span>
          </Button>
        </header>

        <div className="flex-1 overflow-y-auto p-6 max-w-3xl">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {groups.map((group) => (
              <div
                key={group.id}
                onClick={() => navigate(`/chats/${group.id}`)}
                className="flex items-center gap-3 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-primary-500 cursor-pointer transition-all hover:shadow-md bg-white dark:bg-slate-800/40"
              >
                <Avatar src={group.avatarUrl} name={group.title} size="lg" />
                <div className="flex flex-col overflow-hidden">
                  <span className="font-semibold text-sm text-slate-900 dark:text-slate-100 truncate">
                    {group.title}
                  </span>
                  <span className="text-xs text-slate-400">
                    {group.participants.length} thành viên
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <CreateGroupModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
      </div>
    </AppShell>
  );
};

export default GroupsPage;

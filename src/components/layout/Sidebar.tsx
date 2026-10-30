import React, { useState } from 'react';
import { SidebarHeader } from './SidebarHeader';
import { BottomTabBar } from './BottomTabBar';
import { ConversationList } from '../chat/conversation-list/ConversationList';
import { CreateGroupModal } from '../group/CreateGroupModal';
import { useUiStore } from '../../stores/uiStore';

export const Sidebar: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [isCreateGroupOpen, setIsCreateGroupOpen] = useState(false);
  const activeTab = useUiStore((s) => s.activeTab);

  return (
    <aside className="flex h-full w-full flex-col border-r border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 md:w-80 lg:w-96 shrink-0 overflow-hidden">
      <SidebarHeader
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onCreateGroupClick={() => setIsCreateGroupOpen(true)}
      />

      <div className="flex-1 overflow-y-auto">
        {/* Render Conversation List for chats, or placeholder for other tabs */}
        {activeTab === 'chats' ? (
          <ConversationList searchQuery={searchQuery} />
        ) : (
          <div className="p-4 text-center text-xs text-slate-400">
            Xem nội dung tab tại trang chi tiết
          </div>
        )}
      </div>

      <BottomTabBar />

      <CreateGroupModal
        isOpen={isCreateGroupOpen}
        onClose={() => setIsCreateGroupOpen(false)}
      />
    </aside>
  );
};

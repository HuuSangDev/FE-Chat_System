import { useState } from 'react';
import { Archive } from 'lucide-react';
import { SidebarHeader } from './SidebarHeader';
import { BottomTabBar } from './BottomTabBar';
import { ConversationList } from '../chat/conversation-list/ConversationList';
import { CreateGroupModal } from '../group/CreateGroupModal';
import { useUiStore } from '../../stores/uiStore';
import { cn } from '../../lib/cn';

export const Sidebar = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [showArchived, setShowArchived] = useState(false);
  const [isCreateGroupOpen, setIsCreateGroupOpen] = useState(false);
  const activeTab = useUiStore((s) => s.activeTab);

  return (
    <aside className="flex h-full w-full flex-col border-r border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 md:w-80 lg:w-96 shrink-0 overflow-hidden">
      <SidebarHeader
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onCreateGroupClick={() => setIsCreateGroupOpen(true)}
      />

      {'chats' === activeTab && (
        <div className="flex items-center gap-1 border-b border-slate-100 px-3 py-2 dark:border-slate-800">
          <button
            type="button"
            onClick={() => setShowArchived(false)}
            className={cn(
              'flex-1 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors',
              !showArchived
                ? 'bg-primary-50 text-primary-700 dark:bg-primary-950/50 dark:text-primary-300'
                : 'text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800',
            )}
          >
            Tất cả
          </button>
          <button
            type="button"
            onClick={() => setShowArchived(true)}
            className={cn(
              'flex flex-1 items-center justify-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors',
              showArchived
                ? 'bg-primary-50 text-primary-700 dark:bg-primary-950/50 dark:text-primary-300'
                : 'text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800',
            )}
          >
            <Archive className="h-3.5 w-3.5" />
            <span>Lưu trữ</span>
          </button>
        </div>
      )}

      <div className="flex-1 overflow-y-auto">
        {/* Render Conversation List for chats, or placeholder for other tabs */}
        {'chats' === activeTab ? (
          <ConversationList searchQuery={searchQuery} archived={showArchived} />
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

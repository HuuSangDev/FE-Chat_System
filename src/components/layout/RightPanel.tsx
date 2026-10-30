import React from 'react';
import { X } from 'lucide-react';
import { useUiStore } from '../../stores/uiStore';
import { ThreadPanel } from '../chat/thread/ThreadPanel';
import { GroupInfoPanel } from '../group/GroupInfoPanel';
import { Button } from '../ui';

interface RightPanelProps {
  conversationId?: string;
}

export const RightPanel: React.FC<RightPanelProps> = ({ conversationId }) => {
  const isRightPanelOpen = useUiStore((s) => s.isRightPanelOpen);
  const rightPanelType = useUiStore((s) => s.rightPanelType);
  const toggleRightPanel = useUiStore((s) => s.toggleRightPanel);
  const activeThreadMessageId = useUiStore((s) => s.activeThreadMessageId);

  if (!isRightPanelOpen) return null;

  return (
    <aside className="flex h-full w-80 lg:w-96 flex-col border-l border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 shrink-0 overflow-hidden shadow-lg transition-all animate-in slide-in-from-right-4 duration-200">
      <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 dark:border-slate-800">
        <h3 className="font-bold text-sm text-slate-800 dark:text-slate-100">
          {rightPanelType === 'thread' ? 'Phản hồi trong luồng' : 'Thông tin cuộc trò chuyện'}
        </h3>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => toggleRightPanel(false)}
          className="h-8 w-8 rounded-full"
        >
          <X className="h-4 w-4" />
        </Button>
      </div>

      <div className="flex-1 overflow-y-auto">
        {rightPanelType === 'thread' && activeThreadMessageId && (
          <ThreadPanel messageId={activeThreadMessageId} />
        )}
        {rightPanelType === 'info' && (
          <GroupInfoPanel conversationId={conversationId} />
        )}
      </div>
    </aside>
  );
};

import React from 'react';
import { Sidebar } from './Sidebar';
import { RightPanel } from './RightPanel';
import { IncomingCallDialog } from '../call/IncomingCallDialog';
import { useSocket } from '../../hooks/socket/useSocket';
import { usePresence } from '../../hooks/socket/usePresence';

interface AppShellProps {
  children: React.ReactNode;
  activeConversationId?: string;
}

export const AppShell: React.FC<AppShellProps> = ({ children, activeConversationId }) => {
  // Activate socket connection & presence heartbeat at top shell level
  useSocket();
  usePresence();

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-slate-100 dark:bg-slate-950">
      {/* Zone 1: Sidebar with conversations and bottom tab bar */}
      <Sidebar />

      {/* Zone 2: Main Content (Active Chat / Tab View) */}
      <main className="flex flex-1 flex-col overflow-hidden bg-slate-50 dark:bg-slate-950">
        {children}
      </main>

      {/* Zone 3: Right Panel (Info, Thread, Media) */}
      <RightPanel conversationId={activeConversationId} />

      {/* Global Realtime Call Dialog */}
      <IncomingCallDialog />
    </div>
  );
};

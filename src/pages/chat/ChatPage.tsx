import React from 'react';
import { Outlet, useParams } from 'react-router-dom';
import { AppShell } from '../../components/layout/AppShell';

export const ChatPage: React.FC = () => {
  const { conversationId } = useParams();

  return (
    <AppShell activeConversationId={conversationId}>
      <Outlet />
    </AppShell>
  );
};

export default ChatPage;

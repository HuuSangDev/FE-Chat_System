import React from 'react';
import { useParams } from 'react-router-dom';
import { ChatHeader } from '../../components/chat/chat-header/ChatHeader';
import { MessageList } from '../../components/chat/message-list/MessageList';
import { Composer } from '../../components/chat/composer/Composer';
import { useMessages } from '../../features/messages/useMessages';
import { useConversations } from '../../features/conversations/useConversations';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { LoadingSkeleton } from '../../components/common/LoadingSkeleton';

export const ConversationRoute: React.FC = () => {
  const { conversationId = '' } = useParams<{ conversationId: string }>();

  const { data: conversations } = useConversations();
  const activeConversation = conversations?.find((c) => c.id === conversationId);

  const {
    messages,
    isLoading,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
  } = useMessages(conversationId);

  useDocumentTitle(activeConversation?.title ?? 'Đang trò chuyện');

  if (!activeConversation && isLoading) {
    return (
      <div className="flex h-full w-full flex-col p-4">
        <LoadingSkeleton count={5} type="message" />
      </div>
    );
  }

  return (
    <div className="flex h-full w-full flex-col overflow-hidden bg-white dark:bg-slate-950">
      {activeConversation ? (
        <ChatHeader conversation={activeConversation} />
      ) : (
        <div className="h-16 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900" />
      )}

      <MessageList
        messages={messages}
        isLoading={isLoading}
        hasMore={hasNextPage}
        onLoadMore={() => void fetchNextPage()}
        isLoadingMore={isFetchingNextPage}
      />

      <Composer conversationId={conversationId} />
    </div>
  );
};

export default ConversationRoute;

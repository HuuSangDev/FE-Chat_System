import React from 'react';
import { ChatHeader } from '../../components/chat/chat-header/ChatHeader';
import { MessageList } from '../../components/chat/message-list/MessageList';
import { Composer } from '../../components/chat/composer/Composer';
import { useChatPageHooks } from './useChatPageHooks';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { LoadingSkeleton } from '../../components/common/LoadingSkeleton';
import { Loader2 } from 'lucide-react';

export const ConversationRoute: React.FC = () => {
  const {
    conversationId,
    isNew,
    isStartingChat,
    activeConversation,
    messages,
    isLoadingMessages,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
    typingUsers,
  } = useChatPageHooks();

  useDocumentTitle(activeConversation?.title ?? 'Đang trò chuyện');

  // Đang khởi tạo cuộc trò chuyện mới từ user contact
  if (isNew && isStartingChat) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center p-6 bg-white dark:bg-slate-950 text-slate-500">
        <Loader2 className="h-8 w-8 animate-spin text-primary-600 mb-2" />
        <p className="text-sm font-medium">Đang thiết lập cuộc trò chuyện...</p>
      </div>
    );
  }

  // Đang tải tin nhắn ban đầu
  if (!activeConversation && isLoadingMessages) {
    return (
      <div className="flex h-full w-full flex-col p-4 bg-white dark:bg-slate-950">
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
        isLoading={isLoadingMessages}
        hasMore={hasNextPage}
        onLoadMore={() => void fetchNextPage()}
        onFetchMore={() => fetchNextPage()}
        isLoadingMore={isFetchingNextPage}
        typingUsers={typingUsers}
        conversationType={activeConversation?.type}
        myRole={activeConversation?.myRole}
      />

      <Composer conversationId={conversationId} />
    </div>
  );
};

export default ConversationRoute;

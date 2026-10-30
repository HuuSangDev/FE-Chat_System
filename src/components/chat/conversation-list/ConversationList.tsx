import React from 'react';
import { useParams } from 'react-router-dom';
import { ConversationItem } from './ConversationItem';
import { LoadingSkeleton } from '../../common/LoadingSkeleton';
import { EmptyState } from '../../common/EmptyState';
import { ErrorState } from '../../common/ErrorState';
import { useConversations } from '../../../features/conversations/useConversations';

interface ConversationListProps {
  searchQuery?: string;
}

export const ConversationList: React.FC<ConversationListProps> = ({ searchQuery = '' }) => {
  const { conversationId } = useParams();
  const { data: conversations, isLoading, isError, refetch } = useConversations();

  if (isLoading) {
    return <LoadingSkeleton type="conversation" count={6} />;
  }

  if (isError) {
    return <ErrorState onRetry={() => void refetch()} />;
  }

  const filtered = (conversations ?? []).filter((c) =>
    c.title.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  if (filtered.length === 0) {
    return (
      <EmptyState
        title={searchQuery ? 'Không tìm thấy kết quả' : 'Chưa có hội thoại nào'}
        description={searchQuery ? 'Thử tìm kiếm với từ khóa khác' : 'Tạo nhóm hoặc nhắn tin cho bạn bè'}
      />
    );
  }

  return (
    <div className="divide-y divide-slate-100 dark:divide-slate-800/60">
      {filtered.map((conv) => (
        <ConversationItem
          key={conv.id}
          conversation={conv}
          isActive={conv.id === conversationId}
        />
      ))}
    </div>
  );
};

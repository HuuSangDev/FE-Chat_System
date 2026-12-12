import { Pin } from 'lucide-react';
import { useParams } from 'react-router-dom';
import { ConversationItem } from './ConversationItem';
import { LoadingSkeleton } from '../../common/LoadingSkeleton';
import { EmptyState } from '../../common/EmptyState';
import { ErrorState } from '../../common/ErrorState';
import { useConversations } from '../../../features/conversations/useConversations';

export type ConversationListProps = {
  /**
   * Filter text applied to conversation titles.
   * @defaultValue ''
   */
  searchQuery?: string;
  /**
   * Whether to list archived conversations instead of active chats.
   * @defaultValue false
   */
  archived?: boolean;
};

export const ConversationList = ({
  searchQuery = '',
  archived = false,
}: ConversationListProps) => {
  const { conversationId } = useParams();
  const { data: conversations, isLoading, isError, refetch } = useConversations(
    archived ? { archived: true } : undefined,
  );

  if (isLoading) {
    return <LoadingSkeleton type="conversation" count={6} />;
  }

  if (isError) {
    return <ErrorState onRetry={() => void refetch()} />;
  }

  const filtered = (conversations ?? []).filter((c) =>
    c.title.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  if (0 === filtered.length) {
    return (
      <EmptyState
        title={
          searchQuery
            ? 'Không tìm thấy kết quả'
            : archived
              ? 'Chưa có hội thoại lưu trữ'
              : 'Chưa có hội thoại nào'
        }
        description={
          searchQuery
            ? 'Thử tìm kiếm với từ khóa khác'
            : archived
              ? 'Các hội thoại bạn lưu trữ sẽ xuất hiện tại đây'
              : 'Tạo nhóm hoặc nhắn tin cho bạn bè'
        }
      />
    );
  }

  const pinnedItems = archived ? [] : filtered.filter((c) => Boolean(c.isPinned));
  const regularItems = archived ? filtered : filtered.filter((c) => !c.isPinned);

  return (
    <div className="divide-y divide-slate-100 dark:divide-slate-800/60">
      {pinnedItems.length > 0 && (
        <div>
          <div className="flex items-center gap-1.5 bg-slate-50/80 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:bg-slate-800/40 dark:text-slate-400">
            <Pin className="h-3 w-3 text-primary-500" />
            <span>Đã ghim ({pinnedItems.length})</span>
          </div>
          {pinnedItems.map((conv) => (
            <ConversationItem
              key={conv.id}
              conversation={conv}
              isActive={conv.id === conversationId}
            />
          ))}
          {regularItems.length > 0 && (
            <div className="bg-slate-50/80 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:bg-slate-800/40 dark:text-slate-400">
              Tất cả hội thoại
            </div>
          )}
        </div>
      )}

      {regularItems.map((conv) => (
        <ConversationItem
          key={conv.id}
          conversation={conv}
          isActive={conv.id === conversationId}
        />
      ))}
    </div>
  );
};

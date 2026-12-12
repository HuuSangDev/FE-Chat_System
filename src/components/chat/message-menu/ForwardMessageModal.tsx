import { useMemo, useState } from 'react';
import { Check, CheckCircle2, Forward, Search, X, AlertCircle } from 'lucide-react';
import { Avatar, Button, Modal } from '../../ui';
import { useConversations } from '../../../features/conversations/useConversations';
import { useForwardMessage } from '../../../features/messages/useForwardMessage';
import type { ForwardMessageResultItem, Message } from '../../../types/message.types';
import { cn } from '../../../lib/cn';

const MAX_FORWARD_TARGETS = 5;

export type ForwardMessageModalProps = {
  /**
   * Controls modal visibility.
   * @defaultValue false
   */
  isOpen: boolean;
  /**
   * Callback invoked when closing the modal.
   */
  onClose: () => void;
  /**
   * Message being forwarded.
   */
  message: Message | null;
};

export const ForwardMessageModal = ({
  isOpen,
  onClose,
  message,
}: ForwardMessageModalProps) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [results, setResults] = useState<ForwardMessageResultItem[] | null>(null);

  const { data: conversations = [] } = useConversations();
  const { mutate: forwardMessage, isPending } = useForwardMessage();

  const filteredConversations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return conversations.filter((c) => !q || c.title.toLowerCase().includes(q));
  }, [conversations, searchQuery]);

  const conversationTitleMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const c of conversations) {
      map.set(c.id, c.title);
    }
    return map;
  }, [conversations]);

  const handleClose = () => {
    setSearchQuery('');
    setSelectedIds([]);
    setResults(null);
    onClose();
  };

  const handleToggleConversation = (convId: string) => {
    setResults(null);
    setSelectedIds((prev) => {
      if (prev.includes(convId)) {
        return prev.filter((id) => id !== convId);
      }
      if (prev.length >= MAX_FORWARD_TARGETS) {
        return prev;
      }
      return [...prev, convId];
    });
  };

  const handleSubmit = () => {
    if (!message || 0 === selectedIds.length) return;
    forwardMessage(
      { messageId: message.id, conversationIds: selectedIds },
      {
        onSuccess: (res) => {
          if (0 === res.failureCount) {
            handleClose();
            return;
          }
          setResults(res.results);
        },
      },
    );
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Chuyển tiếp tin nhắn"
      description={`Chọn tối đa ${MAX_FORWARD_TARGETS} hội thoại để chuyển tiếp tin nhắn.`}
    >
      <div className="space-y-3">
        {message && (
          <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-600 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-300 truncate">
            {message.content || `[${message.type.toUpperCase()}]`}
          </div>
        )}

        {/* Search Conversations */}
        <div className="relative flex items-center">
          <Search className="absolute left-3 h-3.5 w-3.5 text-slate-400 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Tìm kiếm cuộc trò chuyện..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-8 pr-8 text-xs text-slate-900 placeholder:text-slate-400 focus:border-primary-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Xóa tìm kiếm hội thoại"
              className="absolute right-2.5 text-slate-400 hover:text-slate-600"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* Multi-select List */}
        <div className="max-h-60 overflow-y-auto space-y-1.5 pr-1">
          {0 === filteredConversations.length ? (
            <div className="py-6 text-center text-xs text-slate-400">
              Không tìm thấy cuộc trò chuyện phù hợp
            </div>
          ) : (
            filteredConversations.map((conv) => {
              const isSelected = selectedIds.includes(conv.id);
              const isLimitReached = !isSelected && selectedIds.length >= MAX_FORWARD_TARGETS;
              return (
                <button
                  key={conv.id}
                  type="button"
                  disabled={isLimitReached}
                  onClick={() => handleToggleConversation(conv.id)}
                  className={cn(
                    'flex w-full items-center justify-between rounded-xl border p-2 text-left text-xs transition-colors disabled:opacity-45',
                    isSelected
                      ? 'border-primary-500 bg-primary-50/70 dark:bg-primary-950/30'
                      : 'border-slate-200 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800/60',
                  )}
                >
                  <div className="flex items-center gap-2.5 overflow-hidden">
                    <Avatar src={conv.avatarUrl} name={conv.title} size="sm" />
                    <span className="font-medium text-slate-800 dark:text-slate-100 truncate">
                      {conv.title}
                    </span>
                  </div>
                  <div
                    className={cn(
                      'flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors',
                      isSelected
                        ? 'border-primary-600 bg-primary-600 text-white'
                        : 'border-slate-300 dark:border-slate-600',
                    )}
                  >
                    {isSelected && <Check className="h-3 w-3" />}
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Partial Results Summary */}
        {results && (
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-2.5 space-y-1.5 dark:border-slate-700 dark:bg-slate-800/60">
            <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
              Kết quả chuyển tiếp:
            </span>
            {results.map((item) => (
              <div key={item.conversationId} className="flex items-center justify-between text-xs">
                <span className="truncate text-slate-700 dark:text-slate-200">
                  {conversationTitleMap.get(item.conversationId) ?? item.conversationId}
                </span>
                {item.success ? (
                  <span className="inline-flex items-center gap-1 text-emerald-600">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>Thành công</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-rose-600">
                    <AlertCircle className="h-3.5 w-3.5" />
                    <span>{item.error || 'Thất bại'}</span>
                  </span>
                )}
              </div>
            ))}
          </div>
        )}

        <div className="flex items-center justify-between pt-2">
          <span className="text-[11px] text-slate-400">
            Đã chọn {selectedIds.length}/{MAX_FORWARD_TARGETS}
          </span>
          <div className="flex items-center gap-2">
            <Button type="button" variant="ghost" size="sm" onClick={handleClose} disabled={isPending}>
              Đóng
            </Button>
            <Button
              type="button"
              variant="primary"
              size="sm"
              isLoading={isPending}
              disabled={0 === selectedIds.length}
              onClick={handleSubmit}
            >
              <Forward className="h-3.5 w-3.5 mr-1" />
              <span>Chuyển tiếp</span>
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  );
};

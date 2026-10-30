import React, { useState } from 'react';
import { MoreVertical, Pin, VolumeX, AtSign } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Avatar, Badge, Popover } from '../../ui';
import { LastMessagePreview } from './LastMessagePreview';
import { formatConversationTime } from '../../../lib/dateFormat';
import { cn } from '../../../lib/cn';
import { useAuthStore } from '../../../stores/authStore';
import type { Conversation } from '../../../types/conversation.types';

interface ConversationItemProps {
  conversation: Conversation;
  isActive?: boolean;
}

export const ConversationItem: React.FC<ConversationItemProps> = ({
  conversation,
  isActive = false,
}) => {
  const navigate = useNavigate();
  const currentUserId = useAuthStore((s) => s.user?.id);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [menuCoords, setMenuCoords] = useState<{ top: number; left: number } | null>(null);

  const isMe = conversation.lastMessage?.senderId === currentUserId;
  const isOnline = conversation.isOnline || conversation.participants.some((p) => p.status === 'online');

  const handleMenuClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    const rect = e.currentTarget.getBoundingClientRect();
    setMenuCoords({ top: rect.bottom + 4, left: rect.left });
    setIsMenuOpen(true);
  };

  return (
    <div
      onClick={() => navigate(`/chats/${conversation.id}`)}
      className={cn(
        'group relative flex items-center gap-3 p-3 cursor-pointer select-none transition-colors border-b border-slate-100 dark:border-slate-800/60',
        isActive
          ? 'bg-primary-50/80 dark:bg-primary-950/40'
          : 'hover:bg-slate-50 dark:hover:bg-slate-800/50',
      )}
    >
      {/* Avatar & Online Dot */}
      <Avatar
        src={conversation.avatarUrl}
        name={conversation.title}
        size="md"
        status={isOnline ? 'online' : 'offline'}
        showPresence={conversation.type === 'direct'}
      />

      {/* Middle Content */}
      <div className="flex flex-1 flex-col overflow-hidden">
        <div className="flex items-center justify-between gap-1">
          <span className="font-semibold text-sm text-slate-900 dark:text-slate-100 truncate">
            {conversation.title}
          </span>
          {conversation.lastMessage?.createdAt && (
            <span className="text-[11px] text-slate-400 shrink-0">
              {formatConversationTime(conversation.lastMessage.createdAt)}
            </span>
          )}
        </div>

        <div className="mt-1 flex items-center justify-between gap-2">
          <div className="flex-1 truncate">
            {conversation.lastMessage ? (
              <LastMessagePreview
                type={conversation.lastMessage.type}
                content={conversation.lastMessage.content}
                senderName={conversation.lastMessage.senderName}
                isMe={isMe}
              />
            ) : (
              <span className="text-xs text-slate-400 italic">Chưa có tin nhắn</span>
            )}
          </div>

          <div className="flex items-center gap-1 shrink-0">
            {conversation.isPinned && <Pin className="h-3.5 w-3.5 text-primary-500 fill-primary-500" />}
            {conversation.isMuted && <VolumeX className="h-3.5 w-3.5 text-slate-400" />}

            {conversation.unreadMentionsCount > 0 && (
              <span className="flex h-4 w-4 items-center justify-center rounded-full bg-amber-500 text-[10px] font-bold text-white">
                <AtSign className="h-2.5 w-2.5" />
              </span>
            )}

            {conversation.unreadCount > 0 && (
              <Badge variant="primary" count={conversation.unreadCount} />
            )}
          </div>
        </div>
      </div>

      {/* Context Menu "⋮" Button (visible on group hover) */}
      <button
        onClick={handleMenuClick}
        className="opacity-0 group-hover:opacity-100 transition-opacity p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-md"
        title="Tùy chọn hội thoại"
      >
        <MoreVertical className="h-4 w-4" />
      </button>

      {/* Menu dropdown */}
      <Popover
        isOpen={isMenuOpen}
        onClose={() => setIsMenuOpen(false)}
        coords={menuCoords}
        className="w-40"
      >
        <div className="flex flex-col text-xs py-1">
          <button
            onClick={() => setIsMenuOpen(false)}
            className="flex items-center gap-2 px-3 py-2 text-left hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md"
          >
            <Pin className="h-3.5 w-3.5" />
            <span>Ghim hội thoại</span>
          </button>
          <button
            onClick={() => setIsMenuOpen(false)}
            className="flex items-center gap-2 px-3 py-2 text-left hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md"
          >
            <VolumeX className="h-3.5 w-3.5" />
            <span>Tắt thông báo</span>
          </button>
          <button
            onClick={() => setIsMenuOpen(false)}
            className="flex items-center gap-2 px-3 py-2 text-left text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-md"
          >
            <span>Xóa hội thoại</span>
          </button>
        </div>
      </Popover>
    </div>
  );
};

import React, { useState } from 'react';
import { Phone, Video, Bot, Info, ArrowLeft, UserPlus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Avatar, Button } from '../../ui';
import { PresenceText } from './PresenceText';
import { AddMemberModal } from '../../group/AddMemberModal';
import { useUiStore } from '../../../stores/uiStore';
import { useTyping } from '../../../hooks/socket/useTyping';
import type { Conversation } from '../../../types/conversation.types';

interface ChatHeaderProps {
  conversation: Conversation;
}

export const ChatHeader: React.FC<ChatHeaderProps> = ({ conversation }) => {
  const navigate = useNavigate();
  const [isAddMemberOpen, setIsAddMemberOpen] = useState(false);
  const toggleRightPanel = useUiStore((s) => s.toggleRightPanel);
  const setRightPanelType = useUiStore((s) => s.setRightPanelType);
  const setIncomingCall = useUiStore((s) => s.setIncomingCall);

  const { typingUsers } = useTyping(conversation.id);

  const isGroup = 'group' === conversation.type;
  const myRole = conversation.myRole ?? 'member';
  const addPolicy = conversation.addMemberPolicy ?? 'ADMIN_ONLY';
  const canAddMembers =
    isGroup && ('owner' === myRole || 'admin' === myRole || 'ALL_MEMBERS' === addPolicy);

  const isOnline = conversation.isOnline || conversation.participants.some((p) => p.status === 'online');
  const typingText =
    typingUsers.length > 0
      ? typingUsers.length === 1
        ? `${typingUsers[0]!.userName} đang nhập...`
        : 'Nhiều người đang nhập...'
      : null;

  const memberCount = isGroup
    ? (conversation.memberCount ?? conversation.participants.length)
    : undefined;

  const handleStartCall = (type: 'audio' | 'video') => {
    setIncomingCall({
      isOpen: true,
      callId: `call-${Date.now()}`,
      callerName: conversation.title,
      callerAvatar: conversation.avatarUrl,
      callType: type,
    });
  };

  const handleInfoClick = () => {
    setRightPanelType('info');
    toggleRightPanel(true);
  };

  return (
    <header className="flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 dark:border-slate-800 dark:bg-slate-900 select-none shrink-0 z-10 shadow-sm">
      {/* Left: Avatar + Title + Status */}
      <div className="flex items-center gap-3 overflow-hidden">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => navigate('/chats')}
          className="md:hidden h-8 w-8 text-slate-500"
          aria-label="Quay lại danh sách"
        >
          <ArrowLeft className="h-5 w-5" />
        </Button>

        <Avatar
          src={conversation.avatarUrl}
          name={conversation.title}
          size="md"
          status={isOnline ? 'online' : 'offline'}
          showPresence={conversation.type === 'direct'}
        />

        <div className="flex flex-col overflow-hidden">
          <h2 className="font-bold text-sm text-slate-900 dark:text-slate-100 truncate">
            {conversation.title}
          </h2>
          <div className="text-xs text-slate-500 dark:text-slate-400">
            <PresenceText
              status={isOnline ? 'online' : 'offline'}
              typingText={typingText}
              memberCount={memberCount}
            />
          </div>
        </div>
      </div>

      {/* Right: Actions */}
      <div className="flex items-center gap-1 sm:gap-2">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => handleStartCall('audio')}
          title="Gọi thoại"
          className="text-slate-600 hover:text-primary-600 dark:text-slate-300"
        >
          <Phone className="h-4 w-4" />
        </Button>

        <Button
          variant="ghost"
          size="icon"
          onClick={() => handleStartCall('video')}
          title="Gọi video"
          className="text-slate-600 hover:text-primary-600 dark:text-slate-300"
        >
          <Video className="h-4 w-4" />
        </Button>

        <Button
          variant="ghost"
          size="icon"
          title="Chat với AI Assistant"
          className="text-slate-600 hover:text-primary-600 dark:text-slate-300"
        >
          <Bot className="h-4 w-4" />
        </Button>

        <div className="h-4 w-px bg-slate-200 dark:bg-slate-800 mx-1" />

        {isGroup && (
          <Button
            variant="ghost"
            size="icon"
            disabled={!canAddMembers}
            onClick={() => setIsAddMemberOpen(true)}
            title={
              canAddMembers
                ? 'Thêm thành viên vào nhóm'
                : 'Chỉ Chủ nhóm hoặc Quản trị viên mới có quyền thêm thành viên'
            }
            className="text-slate-600 hover:text-primary-600 dark:text-slate-300 disabled:opacity-40"
          >
            <UserPlus className="h-4 w-4" />
          </Button>
        )}

        <Button
          variant="ghost"
          size="icon"
          onClick={handleInfoClick}
          title="Thông tin hội thoại"
          className="text-slate-600 hover:text-primary-600 dark:text-slate-300"
        >
          <Info className="h-4 w-4" />
        </Button>
      </div>

      {isGroup && (
        <AddMemberModal
          isOpen={isAddMemberOpen}
          onClose={() => setIsAddMemberOpen(false)}
          conversationId={conversation.id}
          existingMemberIds={conversation.participants.map((p) => p.userId)}
          canAddMembers={canAddMembers}
        />
      )}
    </header>
  );
};

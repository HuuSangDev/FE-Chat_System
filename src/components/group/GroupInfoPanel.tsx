import { useState } from 'react';
import { Bell, BellOff, Edit3, LogOut, ShieldCheck, Trash2, UserPlus } from 'lucide-react';
import { Avatar, Badge, Button } from '../ui';
import { MemberList } from './MemberList';
import { AddMemberModal } from './AddMemberModal';
import { EditGroupModal } from './EditGroupModal';
import { LeaveGroupModal } from './LeaveGroupModal';
import { useConversations } from '../../features/conversations/useConversations';
import { useConversationDetail } from '../../features/conversations/useConversationDetail';
import { useDeleteConversation } from '../../features/conversations/useDeleteConversation';
import { useMuteConversation } from '../../features/conversations/useConversationSettings';

export type GroupInfoPanelProps = {
  /**
   * Active conversation ID shown in the right info panel.
   */
  conversationId?: string;
};

export const GroupInfoPanel = ({ conversationId = '' }: GroupInfoPanelProps) => {
  const [isAddMemberOpen, setIsAddMemberOpen] = useState(false);
  const [isEditGroupOpen, setIsEditGroupOpen] = useState(false);
  const [isLeaveGroupOpen, setIsLeaveGroupOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const { data: detailConversation } = useConversationDetail(
    conversationId && 'new' !== conversationId ? conversationId : '',
  );
  const { data: conversations } = useConversations();
  const listMatch = conversations?.find((c) => c.id === conversationId);
  const conversation = detailConversation ?? listMatch;

  const { mutate: deleteOrHideConversation, isPending: isDeleting } = useDeleteConversation(conversationId);
  const { mutate: muteConversation } = useMuteConversation(conversationId);

  if (!conversation) {
    return <div className="p-4 text-xs text-slate-400">Không tìm thấy thông tin cuộc trò chuyện</div>;
  }

  const isGroup = 'group' === conversation.type;
  const myRole = conversation.myRole ?? 'member';
  const addPolicy = conversation.addMemberPolicy ?? 'ADMIN_ONLY';
  const canAddMembers =
    isGroup && ('owner' === myRole || 'admin' === myRole || 'ALL_MEMBERS' === addPolicy);
  const canEditGroup = isGroup && ('owner' === myRole || 'admin' === myRole);
  const isOwner = isGroup && 'owner' === myRole;

  const memberCount = conversation.memberCount ?? conversation.participants.length;

  const handleMuteNotice = () => {
    muteConversation({ muted: !conversation.isMuted });
  };

  const handleConfirmDeleteOrHide = () => {
    deleteOrHideConversation();
    setConfirmDelete(false);
  };

  const destructiveLabel = isOwner ? 'Giải tán nhóm' : 'Ẩn cuộc trò chuyện';

  return (
    <div className="flex h-full flex-col justify-between">
      <div className="flex-1 overflow-y-auto p-4 space-y-5">
        {/* Top Profile Summary */}
        <div className="flex flex-col items-center text-center pt-1">
          <Avatar
            src={conversation.avatarUrl}
            name={conversation.title}
            size="xl"
            status={conversation.isOnline ? 'online' : 'offline'}
            showPresence={!isGroup}
          />
          <h3 className="mt-3 font-bold text-base text-slate-900 dark:text-slate-100">
            {conversation.title}
          </h3>

          {isGroup ? (
            <div className="mt-1 flex flex-wrap items-center justify-center gap-1.5">
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {memberCount} thành viên
              </span>
              <Badge variant="outline" className="text-[10px] gap-1">
                <ShieldCheck className="h-3 w-3 text-primary-500" />
                <span>{'ALL_MEMBERS' === addPolicy ? 'Mọi người được mời' : 'Chỉ Quản trị mời'}</span>
              </Badge>
            </div>
          ) : (
            <span className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {conversation.isOnline ? 'Đang hoạt động' : 'Ngoại tuyến'}
            </span>
          )}

          {conversation.description && (
            <p className="mt-2 text-xs text-slate-500 dark:text-slate-400 max-w-xs leading-relaxed">
              {conversation.description}
            </p>
          )}
        </div>

        {/* Action Quick Buttons */}
        <div className="flex items-center justify-around border-y border-slate-100 py-3 dark:border-slate-800">
          <button
            type="button"
            onClick={handleMuteNotice}
            className="flex flex-col items-center gap-1 text-slate-600 dark:text-slate-300 hover:text-primary-600 transition-colors"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800">
              {conversation.isMuted ? <BellOff className="h-4 w-4 text-amber-500" /> : <Bell className="h-4 w-4" />}
            </div>
            <span className="text-[11px]">{conversation.isMuted ? 'Bật tin' : 'Tắt tin'}</span>
          </button>

          {isGroup && (
            <button
              type="button"
              disabled={!canAddMembers}
              onClick={() => setIsAddMemberOpen(true)}
              title={
                canAddMembers
                  ? 'Thêm thành viên vào nhóm'
                  : 'Chỉ Chủ nhóm hoặc Quản trị viên mới có quyền thêm thành viên'
              }
              className="flex flex-col items-center gap-1 text-slate-600 dark:text-slate-300 hover:text-primary-600 transition-colors disabled:opacity-40 disabled:pointer-events-none"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800">
                <UserPlus className="h-4 w-4" />
              </div>
              <span className="text-[11px]">Thêm bạn</span>
            </button>
          )}

          {canEditGroup && (
            <button
              type="button"
              onClick={() => setIsEditGroupOpen(true)}
              className="flex flex-col items-center gap-1 text-slate-600 dark:text-slate-300 hover:text-primary-600 transition-colors"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800">
                <Edit3 className="h-4 w-4" />
              </div>
              <span className="text-[11px]">Sửa nhóm</span>
            </button>
          )}
        </div>

        {/* Members Panel (GROUP) */}
        {isGroup && (
          <MemberList
            conversationId={conversation.id}
            myRole={myRole}
            canAddMembers={canAddMembers}
            onOpenAddMember={() => setIsAddMemberOpen(true)}
            members={conversation.participants}
          />
        )}
      </div>

      {/* Bottom Sticky Actions (matches Figma Info Panel footer) */}
      <div className="border-t border-slate-100 bg-white p-3 space-y-2 dark:border-slate-800 dark:bg-slate-900">
        {isGroup && canAddMembers && (
          <Button
            type="button"
            variant="primary"
            size="md"
            onClick={() => setIsAddMemberOpen(true)}
            className="w-full"
          >
            <UserPlus className="h-4 w-4" />
            <span>Thêm thành viên</span>
          </Button>
        )}

        {isGroup && (
          <Button
            type="button"
            variant="ghost"
            onClick={() => setIsLeaveGroupOpen(true)}
            className="w-full justify-start text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
          >
            <LogOut className="h-4 w-4 mr-2" />
            <span>Rời nhóm</span>
          </Button>
        )}

        {(!isGroup || isOwner) &&
          (confirmDelete ? (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-2.5 space-y-2 dark:border-rose-900/50 dark:bg-rose-950/30">
              <p className="text-xs font-medium text-rose-700 dark:text-rose-300 text-center">
                {isOwner
                  ? 'Giải tán nhóm sẽ đóng phòng chat với tất cả thành viên. Tiếp tục?'
                  : 'Bạn chắc chắn muốn ẩn cuộc trò chuyện này?'}
              </p>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setConfirmDelete(false)}
                  className="flex-1"
                >
                  Hủy
                </Button>
                <Button
                  type="button"
                  variant="danger"
                  size="sm"
                  isLoading={isDeleting}
                  onClick={handleConfirmDeleteOrHide}
                  className="flex-1"
                >
                  Xác nhận
                </Button>
              </div>
            </div>
          ) : (
            <Button
              type="button"
              variant="ghost"
              onClick={() => setConfirmDelete(true)}
              className="w-full justify-start text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
            >
              {isOwner ? <Trash2 className="h-4 w-4 mr-2" /> : <LogOut className="h-4 w-4 mr-2" />}
              <span>{destructiveLabel}</span>
            </Button>
          ))}
      </div>

      {/* Modals */}
      {isGroup && (
        <>
          <AddMemberModal
            isOpen={isAddMemberOpen}
            onClose={() => setIsAddMemberOpen(false)}
            conversationId={conversation.id}
            existingMemberIds={conversation.participants.map((p) => p.userId)}
            canAddMembers={canAddMembers}
          />
          <EditGroupModal
            isOpen={isEditGroupOpen}
            onClose={() => setIsEditGroupOpen(false)}
            conversation={conversation}
          />
          <LeaveGroupModal
            isOpen={isLeaveGroupOpen}
            onClose={() => setIsLeaveGroupOpen(false)}
            conversationId={conversation.id}
            conversationTitle={conversation.title}
            myRole={myRole}
            fallbackMembers={conversation.participants}
          />
        </>
      )}
    </div>
  );
};

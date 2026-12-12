import { useEffect, useMemo, useState } from 'react';
import { Crown, LogOut, Sparkles } from 'lucide-react';
import { Avatar, Badge, Button, Modal } from '../ui';
import { useConversationMembers } from '../../features/conversations/useConversationMembers';
import { useLeaveGroup } from '../../features/conversations/useMemberActions';
import { useAuthStore } from '../../stores/authStore';
import type { Participant } from '../../types/conversation.types';
import { cn } from '../../lib/cn';

export type LeaveGroupModalProps = {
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
   * Group conversation ID.
   */
  conversationId: string;
  /**
   * Group display title.
   * @defaultValue 'nhóm'
   */
  conversationTitle?: string;
  /**
   * Current user's role inside the group.
   * @defaultValue 'member'
   */
  myRole?: 'owner' | 'admin' | 'member';
  /**
   * Fallback participants when paged members are not loaded yet.
   * @defaultValue []
   */
  fallbackMembers?: Participant[];
};

export const LeaveGroupModal = ({
  isOpen,
  onClose,
  conversationId,
  conversationTitle = 'nhóm',
  myRole = 'member',
  fallbackMembers = [],
}: LeaveGroupModalProps) => {
  const [selectedSuccessorId, setSelectedSuccessorId] = useState<string>('');
  const currentUserId = useAuthStore((s) => s.user?.id);
  const isOwner = 'owner' === myRole;

  const { members: serverMembers } = useConversationMembers(isOpen ? conversationId : '');
  const sourceMembers = serverMembers.length > 0 ? serverMembers : fallbackMembers;

  const otherMembers = useMemo(
    () => sourceMembers.filter((m) => m.userId !== currentUserId),
    [sourceMembers, currentUserId],
  );

  useEffect(() => {
    if (!isOpen) {
      setSelectedSuccessorId('');
    }
  }, [isOpen]);

  const { mutate: leaveGroup, isPending } = useLeaveGroup(conversationId, onClose);

  const handleConfirmLeave = () => {
    if (isOwner && selectedSuccessorId) {
      leaveGroup({ newOwnerId: selectedSuccessorId });
      return;
    }
    leaveGroup(undefined);
  };

  const isLastMember = otherMembers.length === 0;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isOwner ? 'Rời khỏi nhóm & chuyển quyền' : 'Rời khỏi nhóm'}
      description={
        isLastMember
          ? `Bạn là thành viên cuối cùng của ${conversationTitle}. Rời nhóm sẽ giải tán nhóm này.`
          : isOwner
            ? 'Vì bạn là Chủ nhóm, bạn cần chọn người kế nhiệm hoặc để hệ thống tự chọn trước khi rời nhóm.'
            : `Bạn chắc chắn muốn rời khỏi "${conversationTitle}"? Bạn vẫn có thể xem lại lịch sử tin nhắn trước đó.`
      }
    >
      <div className="space-y-4">
        {isOwner && !isLastMember && (
          <div className="space-y-2">
            <button
              type="button"
              onClick={() => setSelectedSuccessorId('')}
              className={cn(
                'flex w-full items-center gap-2.5 rounded-xl border p-2.5 text-left text-xs transition-colors',
                '' === selectedSuccessorId
                  ? 'border-primary-500 bg-primary-50/70 dark:bg-primary-950/30'
                  : 'border-slate-200 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800/60',
              )}
            >
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-100 text-primary-600 dark:bg-primary-950 dark:text-primary-300">
                <Sparkles className="h-4 w-4" />
              </div>
              <div className="flex-1">
                <p className="font-semibold text-slate-900 dark:text-slate-100">
                  Để hệ thống tự chọn người kế nhiệm
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Ưu tiên Quản trị viên tham gia sớm nhất, sau đó tới Thành viên sớm nhất.
                </p>
              </div>
            </button>

            <div className="max-h-52 overflow-y-auto space-y-1.5 pr-1">
              {otherMembers.map((member) => {
                const isSelected = selectedSuccessorId === member.userId;
                return (
                  <button
                    key={member.userId}
                    type="button"
                    onClick={() => setSelectedSuccessorId(member.userId)}
                    className={cn(
                      'flex w-full items-center justify-between rounded-xl border p-2 text-left text-xs transition-colors',
                      isSelected
                        ? 'border-primary-500 bg-primary-50/70 dark:bg-primary-950/30'
                        : 'border-slate-200 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800/60',
                    )}
                  >
                    <div className="flex items-center gap-2.5 overflow-hidden">
                      <Avatar
                        src={member.avatarUrl}
                        name={member.name}
                        size="sm"
                        status={member.status}
                        showPresence
                      />
                      <span className="font-medium text-slate-800 dark:text-slate-100 truncate">
                        {member.name}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {'admin' === member.role && (
                        <Badge variant="secondary" className="text-[10px]">
                          Quản trị
                        </Badge>
                      )}
                      {isSelected && <Crown className="h-3.5 w-3.5 text-amber-500" />}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="flex items-center justify-end gap-2 pt-2">
          <Button type="button" variant="ghost" size="sm" onClick={onClose} disabled={isPending}>
            Hủy
          </Button>
          <Button
            type="button"
            variant="danger"
            size="sm"
            isLoading={isPending}
            onClick={handleConfirmLeave}
          >
            <LogOut className="h-3.5 w-3.5 mr-1" />
            <span>Xác nhận rời nhóm</span>
          </Button>
        </div>
      </div>
    </Modal>
  );
};

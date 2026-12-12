import React, { useEffect, useRef, useState } from 'react';
import { Crown, Loader2, MoreVertical, Search, Shield, ShieldMinus, UserMinus, UserPlus, X } from 'lucide-react';
import { Avatar, Badge, Button, Modal, Popover } from '../ui';
import { useConversationMembers } from '../../features/conversations/useConversationMembers';
import { useRemoveMember, useUpdateMemberRole } from '../../features/conversations/useMemberActions';
import { useAuthStore } from '../../stores/authStore';
import type { BackendParticipantRole, Participant } from '../../types/conversation.types';

export type MemberListProps = {
  /**
   * Conversation ID to fetch members for.
   */
  conversationId: string;
  /**
   * Current user's role in the conversation.
   * @defaultValue 'member'
   */
  myRole?: 'owner' | 'admin' | 'member';
  /**
   * Whether the current user is allowed to add members.
   * @defaultValue false
   */
  canAddMembers?: boolean;
  /**
   * Callback to open the add-member modal.
   */
  onOpenAddMember?: () => void;
  /**
   * Optional fallback members when operating without server pagination.
   * @defaultValue []
   */
  members?: Participant[];
};

export const MemberList = ({
  conversationId,
  myRole = 'member',
  canAddMembers = false,
  onOpenAddMember,
  members: fallbackMembers = [],
}: MemberListProps) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [menuMember, setMenuMember] = useState<Participant | null>(null);
  const [menuCoords, setMenuCoords] = useState<{ top: number; left: number; align: 'right' } | null>(null);
  const [pendingRemoveMember, setPendingRemoveMember] = useState<Participant | null>(null);
  const [pendingTransferMember, setPendingTransferMember] = useState<Participant | null>(null);

  const currentUserId = useAuthStore((s) => s.user?.id);
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  const { mutate: removeMember, isPending: isRemoving } = useRemoveMember(conversationId);
  const { mutate: updateMemberRole, isPending: isUpdatingRole } = useUpdateMemberRole(conversationId);

  const {
    members: serverMembers,
    totalCount,
    isLoading,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
  } = useConversationMembers(conversationId, searchQuery);

  const displayMembers = serverMembers.length > 0 || !fallbackMembers.length ? serverMembers : fallbackMembers;

  // Infinite scroll for large groups
  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel || !hasNextPage || 'undefined' === typeof IntersectionObserver) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const firstEntry = entries[0];
        if (firstEntry?.isIntersecting && hasNextPage && !isFetchingNextPage) {
          void fetchNextPage();
        }
      },
      { threshold: 0.1 },
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  const canManageMember = (target: Participant): boolean => {
    if (!currentUserId || target.userId === currentUserId) return false;
    if ('owner' === myRole) return 'owner' !== target.role;
    if ('admin' === myRole) return 'member' === target.role;
    return false;
  };

  const handleOpenMenu = (e: React.MouseEvent<HTMLButtonElement>, member: Participant) => {
    e.stopPropagation();
    const rect = e.currentTarget.getBoundingClientRect();
    setMenuCoords({
      top: rect.bottom + 4,
      left: rect.right,
      align: 'right',
    });
    setMenuMember(member);
  };

  const handleCloseMenu = () => {
    setMenuMember(null);
    setMenuCoords(null);
  };

  const handleChangeRoleAction = (targetRole: BackendParticipantRole) => {
    if (!menuMember) return;
    if ('OWNER' === targetRole) {
      setPendingTransferMember(menuMember);
      handleCloseMenu();
      return;
    }
    updateMemberRole({ userId: menuMember.userId, role: targetRole });
    handleCloseMenu();
  };

  const handleRemoveMemberAction = () => {
    if (!menuMember) return;
    setPendingRemoveMember(menuMember);
    handleCloseMenu();
  };

  const handleConfirmRemove = () => {
    if (!pendingRemoveMember) return;
    removeMember(pendingRemoveMember.userId, {
      onSuccess: () => setPendingRemoveMember(null),
    });
  };

  const handleConfirmTransferOwner = () => {
    if (!pendingTransferMember) return;
    updateMemberRole(
      { userId: pendingTransferMember.userId, role: 'OWNER' },
      { onSuccess: () => setPendingTransferMember(null) },
    );
  };

  return (
    <div className="flex flex-col space-y-3">
      {/* Header + Quick Add */}
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
          Thành viên ({totalCount || displayMembers.length})
        </span>
        {onOpenAddMember && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onOpenAddMember}
            disabled={!canAddMembers}
            title={
              canAddMembers
                ? 'Thêm thành viên mới'
                : 'Chỉ Chủ nhóm hoặc Quản trị viên mới có quyền thêm thành viên'
            }
            className="h-7 px-2 text-xs text-primary-600 hover:text-primary-700 disabled:opacity-40"
          >
            <UserPlus className="h-3.5 w-3.5 mr-1" />
            <span>Thêm</span>
          </Button>
        )}
      </div>

      {/* Search Members */}
      <div className="relative flex items-center">
        <Search className="absolute left-2.5 h-3.5 w-3.5 text-slate-400 pointer-events-none" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Tìm kiếm thành viên..."
          className="w-full rounded-xl border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-7 text-xs text-slate-900 placeholder:text-slate-400 focus:border-primary-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            className="absolute right-2 text-slate-400 hover:text-slate-600"
            aria-label="Xóa tìm kiếm thành viên"
          >
            <X className="h-3 w-3" />
          </button>
        )}
      </div>

      {/* Member Rows */}
      {isLoading ? (
        <div className="flex items-center justify-center py-6 text-xs text-slate-400 gap-2">
          <Loader2 className="h-4 w-4 animate-spin text-primary-500" />
          <span>Đang tải danh sách thành viên...</span>
        </div>
      ) : displayMembers.length === 0 ? (
        <div className="py-6 text-center text-xs text-slate-400">
          {searchQuery ? 'Không tìm thấy thành viên phù hợp' : 'Chưa có thành viên nào'}
        </div>
      ) : (
        <div className="space-y-1 max-h-72 overflow-y-auto pr-0.5">
          {displayMembers.map((member) => {
            const manageable = canManageMember(member);
            const isSelf = member.userId === currentUserId;

            return (
              <div
                key={member.userId}
                className="group flex items-center justify-between p-2 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/70 transition-colors"
              >
                <div className="flex items-center gap-2.5 overflow-hidden">
                  <Avatar
                    src={member.avatarUrl}
                    name={member.name}
                    size="sm"
                    status={member.status}
                    showPresence
                  />
                  <div className="flex flex-col overflow-hidden">
                    <span className="text-xs font-medium text-slate-800 dark:text-slate-100 truncate">
                      {member.name}
                      {isSelf && <span className="ml-1 text-[11px] text-slate-400">(Bạn)</span>}
                    </span>
                    <span className="text-[10px] text-slate-400 truncate">
                      {'online' === member.status ? 'Đang hoạt động' : 'Ngoại tuyến'}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  {'owner' === member.role && (
                    <Badge variant="primary" className="text-[10px]">
                      Chủ nhóm
                    </Badge>
                  )}
                  {'admin' === member.role && (
                    <Badge variant="secondary" className="text-[10px]">
                      Quản trị
                    </Badge>
                  )}

                  {manageable && (
                    <button
                      type="button"
                      onClick={(e) => handleOpenMenu(e, member)}
                      className="rounded-md p-1 text-slate-400 opacity-0 group-hover:opacity-100 focus:opacity-100 hover:bg-slate-200/70 hover:text-slate-700 dark:hover:bg-slate-700 dark:hover:text-slate-200 transition-opacity"
                      title="Thao tác thành viên"
                      aria-label={`Thao tác với ${member.name}`}
                    >
                      <MoreVertical className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}

          {/* Infinite scroll sentinel */}
          <div ref={sentinelRef} className="h-1" />

          {isFetchingNextPage && (
            <div className="flex items-center justify-center py-2 text-xs text-slate-400 gap-1.5">
              <Loader2 className="h-3.5 w-3.5 animate-spin text-primary-500" />
              <span>Đang tải thêm...</span>
            </div>
          )}

          {hasNextPage && !isFetchingNextPage && (
            <button
              type="button"
              onClick={() => void fetchNextPage()}
              className="w-full py-1.5 text-center text-xs font-medium text-primary-600 hover:text-primary-700 dark:text-primary-400"
            >
              Tải thêm thành viên
            </button>
          )}
        </div>
      )}

      {/* Role / Remove Member Popover Menu */}
      <Popover isOpen={Boolean(menuMember)} onClose={handleCloseMenu} coords={menuCoords} className="w-52">
        {menuMember && (
          <div className="flex flex-col text-xs py-1">
            {('owner' === myRole || 'admin' === myRole) && 'member' === menuMember.role && (
              <button
                type="button"
                onClick={() => handleChangeRoleAction('ADMIN')}
                className="flex items-center gap-2 px-3 py-2 text-left rounded-md hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <Shield className="h-3.5 w-3.5 text-primary-500" />
                <span>Thăng làm Quản trị</span>
              </button>
            )}

            {'owner' === myRole && 'admin' === menuMember.role && (
              <button
                type="button"
                onClick={() => handleChangeRoleAction('MEMBER')}
                className="flex items-center gap-2 px-3 py-2 text-left rounded-md hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <ShieldMinus className="h-3.5 w-3.5 text-amber-500" />
                <span>Hạ xuống Thành viên</span>
              </button>
            )}

            {'owner' === myRole && 'owner' !== menuMember.role && (
              <button
                type="button"
                onClick={() => handleChangeRoleAction('OWNER')}
                className="flex items-center gap-2 px-3 py-2 text-left rounded-md hover:bg-amber-50 text-amber-700 dark:text-amber-300 dark:hover:bg-amber-950/30"
              >
                <Crown className="h-3.5 w-3.5 text-amber-500" />
                <span>Chuyển quyền chủ nhóm</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleRemoveMemberAction}
              className="flex items-center gap-2 px-3 py-2 text-left text-rose-600 rounded-md hover:bg-rose-50 dark:hover:bg-rose-950/40"
            >
              <UserMinus className="h-3.5 w-3.5" />
              <span>Xóa khỏi nhóm</span>
            </button>
          </div>
        )}
      </Popover>

      {/* Confirm Remove Member Modal */}
      <Modal
        isOpen={Boolean(pendingRemoveMember)}
        onClose={() => setPendingRemoveMember(null)}
        title="Xóa thành viên khỏi nhóm"
        description={
          pendingRemoveMember
            ? `Bạn có chắc chắn muốn xóa ${pendingRemoveMember.name} khỏi nhóm? Người này sẽ không còn nhận được tin nhắn mới.`
            : undefined
        }
      >
        <div className="flex items-center justify-end gap-2 pt-2">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setPendingRemoveMember(null)}
            disabled={isRemoving}
          >
            Hủy
          </Button>
          <Button
            type="button"
            variant="danger"
            size="sm"
            isLoading={isRemoving}
            onClick={handleConfirmRemove}
          >
            Xác nhận xóa
          </Button>
        </div>
      </Modal>

      {/* Confirm Transfer Ownership Modal */}
      <Modal
        isOpen={Boolean(pendingTransferMember)}
        onClose={() => setPendingTransferMember(null)}
        title="Chuyển quyền chủ nhóm"
        description={
          pendingTransferMember
            ? `Chuyển quyền chủ nhóm cho ${pendingTransferMember.name}? Sau khi chuyển, bạn sẽ trở thành Quản trị viên.`
            : undefined
        }
      >
        <div className="flex items-center justify-end gap-2 pt-2">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setPendingTransferMember(null)}
            disabled={isUpdatingRole}
          >
            Hủy
          </Button>
          <Button
            type="button"
            variant="primary"
            size="sm"
            isLoading={isUpdatingRole}
            onClick={handleConfirmTransferOwner}
          >
            Xác nhận chuyển quyền
          </Button>
        </div>
      </Modal>
    </div>
  );
};

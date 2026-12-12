import React, { useMemo, useState } from 'react';
import { Check, Search, ShieldAlert, UserPlus, X } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { Avatar, Badge, Button, Modal } from '../ui';
import { usersApi } from '../../features/users/users.api';
import { useAddMembers, resolveAddMembersErrorMessage } from '../../features/conversations/useAddMembers';
import { useConversationMembers } from '../../features/conversations/useConversationMembers';
import { useDebounce } from '../../hooks/useDebounce';
import { queryKeys } from '../../lib/queryKeys';
import { mapUserResponseToUser, type User } from '../../types/user.types';
import { cn } from '../../lib/cn';

export type AddMemberModalProps = {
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
   * Target group conversation ID.
   */
  conversationId: string;
  /**
   * Optional list of user IDs already in the group to exclude immediately.
   * @defaultValue []
   */
  existingMemberIds?: string[];
  /**
   * Whether the current user has permission to add members.
   * @defaultValue true
   */
  canAddMembers?: boolean;
};

export const AddMemberModal = ({
  isOpen,
  onClose,
  conversationId,
  existingMemberIds = [],
  canAddMembers = true,
}: AddMemberModalProps) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedUserIds, setSelectedUserIds] = useState<string[]>([]);
  const debouncedQuery = useDebounce(searchQuery.trim().toLowerCase(), 200);

  const { members: loadedMembers } = useConversationMembers(isOpen ? conversationId : '');

  const { data: directoryUsers = [], isLoading: isLoadingUsers } = useQuery({
    queryKey: [...queryKeys.users.all, 'directory'],
    queryFn: async () => {
      const list = await usersApi.getAllUsers();
      return list.map(mapUserResponseToUser);
    },
    enabled: isOpen,
  });

  const handleClose = () => {
    setSearchQuery('');
    setSelectedUserIds([]);
    resetMutation();
    onClose();
  };

  const {
    mutate: addMembers,
    isPending,
    error: mutationError,
    reset: resetMutation,
  } = useAddMembers(conversationId, handleClose);

  const excludedMemberSet = useMemo(() => {
    const set = new Set<string>(existingMemberIds);
    for (const m of loadedMembers) {
      set.add(m.userId);
    }
    return set;
  }, [existingMemberIds, loadedMembers]);

  const availableUsers: User[] = useMemo(() => {
    return directoryUsers.filter((u) => {
      if (excludedMemberSet.has(u.id)) {
        return false;
      }
      if (!debouncedQuery) {
        return true;
      }
      const uname = (u.username ?? '').toLowerCase();
      const dname = (u.displayName ?? u.name ?? '').toLowerCase();
      const email = (u.email ?? '').toLowerCase();
      return uname.includes(debouncedQuery) || dname.includes(debouncedQuery) || email.includes(debouncedQuery);
    });
  }, [directoryUsers, excludedMemberSet, debouncedQuery]);

  const selectedUsers = useMemo(
    () => directoryUsers.filter((u) => selectedUserIds.includes(u.id)),
    [directoryUsers, selectedUserIds],
  );

  const handleToggleUser = (userId: string) => {
    if (!canAddMembers) return;
    if (mutationError) {
      resetMutation();
    }
    setSelectedUserIds((prev) =>
      prev.includes(userId) ? prev.filter((id) => id !== userId) : [...prev, userId],
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canAddMembers || 0 === selectedUserIds.length) return;
    addMembers(selectedUserIds);
  };

  const errorMessage = mutationError ? resolveAddMembersErrorMessage(mutationError) : null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Thêm thành viên vào nhóm"
      description="Chọn một hoặc nhiều người dùng để mời vào cuộc trò chuyện nhóm."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {!canAddMembers && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800 dark:border-amber-900/50 dark:bg-amber-950/40 dark:text-amber-200"
          >
            <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
            <span>
              Bạn không đủ quyền thêm thành viên. Hiện nhóm đang bật chính sách chỉ Chủ nhóm hoặc Quản trị viên mới được thêm người.
            </span>
          </div>
        )}

        {errorMessage && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300"
          >
            <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Search Input */}
        <div className="relative flex items-center">
          <Search className="absolute left-3 h-4 w-4 text-slate-400 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Tìm theo tên, username hoặc email..."
            disabled={!canAddMembers}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-8 text-xs text-slate-900 placeholder:text-slate-400 focus:border-primary-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 disabled:opacity-60"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 rounded-full p-0.5 text-slate-400 hover:text-slate-600"
              aria-label="Xóa tìm kiếm"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* Selected Chips */}
        {selectedUsers.length > 0 && (
          <div className="flex flex-wrap gap-1.5 rounded-xl border border-slate-100 bg-slate-50/70 p-2 dark:border-slate-800 dark:bg-slate-800/40">
            {selectedUsers.map((user) => (
              <span
                key={user.id}
                className="inline-flex items-center gap-1 rounded-full bg-primary-100 px-2.5 py-1 text-xs font-medium text-primary-800 dark:bg-primary-950 dark:text-primary-200"
              >
                <span className="max-w-[120px] truncate">{user.name}</span>
                <button
                  type="button"
                  onClick={() => handleToggleUser(user.id)}
                  className="rounded-full p-0.5 hover:bg-primary-200/70 dark:hover:bg-primary-800"
                  aria-label={`Bỏ chọn ${user.name}`}
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
          </div>
        )}

        {/* Available User List */}
        <div className="max-h-60 overflow-y-auto rounded-xl border border-slate-200 divide-y divide-slate-100 dark:border-slate-800 dark:divide-slate-800">
          {isLoadingUsers ? (
            <div className="p-6 text-center text-xs text-slate-400">Đang tải danh sách người dùng...</div>
          ) : availableUsers.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-400">
              {debouncedQuery
                ? 'Không tìm thấy người dùng phù hợp ngoài nhóm'
                : 'Tất cả người dùng khả dụng đã có mặt trong nhóm'}
            </div>
          ) : (
            availableUsers.map((user) => {
              const isSelected = selectedUserIds.includes(user.id);
              return (
                <button
                  key={user.id}
                  type="button"
                  disabled={!canAddMembers}
                  onClick={() => handleToggleUser(user.id)}
                  className={cn(
                    'flex w-full items-center justify-between px-3 py-2.5 text-left transition-colors disabled:opacity-50',
                    isSelected
                      ? 'bg-primary-50/80 text-primary-900 dark:bg-primary-950/40 dark:text-primary-100'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-800/60',
                  )}
                >
                  <div className="flex items-center gap-2.5 overflow-hidden">
                    <Avatar src={user.avatarUrl} name={user.name} size="sm" />
                    <div className="flex flex-col overflow-hidden">
                      <span className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                        {user.name}
                      </span>
                      <span className="text-[11px] text-slate-400 truncate">
                        {user.username ? `@${user.username}` : user.email}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {isSelected && (
                      <Badge variant="primary" className="px-1.5 py-0.5">
                        <Check className="h-3 w-3" />
                      </Badge>
                    )}
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between pt-2">
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Đã chọn {selectedUserIds.length} người
          </span>
          <div className="flex items-center gap-2">
            <Button variant="ghost" type="button" onClick={handleClose}>
              Hủy
            </Button>
            <Button
              variant="primary"
              type="submit"
              isLoading={isPending}
              disabled={!canAddMembers || 0 === selectedUserIds.length}
            >
              <UserPlus className="h-4 w-4 mr-1.5" />
              <span>Thêm vào nhóm</span>
            </Button>
          </div>
        </div>
      </form>
    </Modal>
  );
};

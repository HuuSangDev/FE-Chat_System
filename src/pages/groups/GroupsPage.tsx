import React, { useMemo, useState } from 'react';
import { MessageSquare, Plus, Search, UserPlus, Users } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { AppShell } from '../../components/layout/AppShell';
import { CreateGroupModal } from '../../components/group/CreateGroupModal';
import { AddMemberModal } from '../../components/group/AddMemberModal';
import { LoadingSkeleton } from '../../components/common/LoadingSkeleton';
import { EmptyState } from '../../components/common/EmptyState';
import { Avatar, Badge, Button } from '../../components/ui';
import { useConversations } from '../../features/conversations/useConversations';
import { useUiStore } from '../../stores/uiStore';
import type { Conversation } from '../../types/conversation.types';

export const GroupsPage = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [addMemberGroup, setAddMemberGroup] = useState<Conversation | null>(null);

  const navigate = useNavigate();
  const setRightPanelType = useUiStore((s) => s.setRightPanelType);
  const { data: conversations, isLoading } = useConversations();

  const groups = useMemo(() => {
    const onlyGroups = (conversations ?? []).filter((c) => 'group' === c.type);
    const q = searchQuery.trim().toLowerCase();
    if (!q) return onlyGroups;
    return onlyGroups.filter((g) => g.title.toLowerCase().includes(q));
  }, [conversations, searchQuery]);

  const handleOpenGroupChat = (groupId: string) => {
    navigate(`/chats/${groupId}`);
  };

  const handleOpenGroupMembers = (e: React.MouseEvent, groupId: string) => {
    e.stopPropagation();
    setRightPanelType('info');
    navigate(`/chats/${groupId}`);
  };

  const canUserAddMembers = (group: Conversation) => {
    const role = group.myRole ?? 'member';
    const policy = group.addMemberPolicy ?? 'ADMIN_ONLY';
    return 'owner' === role || 'admin' === role || 'ALL_MEMBERS' === policy;
  };

  return (
    <AppShell>
      <div className="flex h-full w-full flex-col bg-white dark:bg-slate-900 overflow-hidden">
        <header className="flex h-16 items-center justify-between border-b border-slate-200 px-6 dark:border-slate-800 shrink-0">
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100">
              Nhóm trò chuyện
            </h2>
            <Badge variant="secondary">{groups.length}</Badge>
          </div>

          <Button type="button" variant="primary" size="sm" onClick={() => setIsModalOpen(true)}>
            <Plus className="h-4 w-4 mr-1.5" />
            <span>Tạo nhóm mới</span>
          </Button>
        </header>

        <div className="flex-1 overflow-y-auto p-6 max-w-4xl space-y-5">
          {/* Search Groups */}
          <div className="relative flex items-center max-w-md">
            <Search className="absolute left-3 h-4 w-4 text-slate-400 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm kiếm nhóm theo tên..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-primary-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>

          {isLoading ? (
            <LoadingSkeleton count={4} />
          ) : 0 === groups.length ? (
            <EmptyState
              icon={<Users className="h-7 w-7" />}
              title={searchQuery ? 'Không tìm thấy nhóm phù hợp' : 'Bạn chưa tham gia nhóm nào'}
              description={
                searchQuery
                  ? 'Thử tìm kiếm với tên nhóm khác'
                  : 'Tạo một nhóm trò chuyện mới để kết nối nhiều thành viên cùng lúc.'
              }
              actionLabel={searchQuery ? undefined : 'Tạo nhóm mới'}
              onAction={searchQuery ? undefined : () => setIsModalOpen(true)}
            />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {groups.map((group) => {
                const canAdd = canUserAddMembers(group);
                return (
                  <div
                    key={group.id}
                    onClick={() => handleOpenGroupChat(group.id)}
                    className="flex flex-col justify-between gap-3 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-primary-500 cursor-pointer transition-all hover:shadow-md bg-white dark:bg-slate-800/40"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 overflow-hidden">
                        <Avatar src={group.avatarUrl} name={group.title} size="lg" />
                        <div className="flex flex-col overflow-hidden">
                          <span className="font-semibold text-sm text-slate-900 dark:text-slate-100 truncate">
                            {group.title}
                          </span>
                          <span className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                            {group.lastMessage?.content ?? 'Nhấn để mở phòng chat nhóm'}
                          </span>
                        </div>
                      </div>

                      {'owner' === group.myRole && (
                        <Badge variant="primary" className="text-[10px]">
                          Chủ nhóm
                        </Badge>
                      )}
                      {'admin' === group.myRole && (
                        <Badge variant="secondary" className="text-[10px]">
                          Quản trị
                        </Badge>
                      )}
                    </div>

                    <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        disabled={!canAdd}
                        onClick={(e) => {
                          e.stopPropagation();
                          setAddMemberGroup(group);
                        }}
                        title={
                          canAdd
                            ? 'Thêm thành viên vào nhóm'
                            : 'Chỉ Chủ nhóm / Quản trị được thêm thành viên'
                        }
                        className="text-xs h-7 px-2.5"
                      >
                        <UserPlus className="h-3.5 w-3.5 mr-1" />
                        <span>Thêm bạn</span>
                      </Button>

                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={(e) => handleOpenGroupMembers(e, group.id)}
                        className="text-xs h-7 px-2.5"
                      >
                        <Users className="h-3.5 w-3.5 mr-1" />
                        <span>Thành viên</span>
                      </Button>

                      <Button
                        type="button"
                        variant="primary"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleOpenGroupChat(group.id);
                        }}
                        className="text-xs h-7 px-2.5"
                      >
                        <MessageSquare className="h-3.5 w-3.5 mr-1" />
                        <span>Nhắn tin</span>
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <CreateGroupModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />

        {addMemberGroup && (
          <AddMemberModal
            isOpen={Boolean(addMemberGroup)}
            onClose={() => setAddMemberGroup(null)}
            conversationId={addMemberGroup.id}
            canAddMembers={canUserAddMembers(addMemberGroup)}
          />
        )}
      </div>
    </AppShell>
  );
};

export default GroupsPage;

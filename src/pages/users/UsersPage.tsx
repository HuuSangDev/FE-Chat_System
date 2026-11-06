import React, { useState } from 'react';
import { AppShell } from '../../components/layout/AppShell';
import { UserListItem } from '../../components/user/UserListItem';
import { UserSearchInput } from '../../components/user/UserSearchInput';
import { LoadingSkeleton } from '../../components/common/LoadingSkeleton';
import { EmptyState } from '../../components/common/EmptyState';
import { useUserSearch } from '../../features/users/useUserSearch';
import { useCreateConversation } from '../../features/conversations/useCreateConversation';
import type { User } from '../../types/user.types';

export const UsersPage: React.FC = () => {
  const [query, setQuery] = useState('');
  const { data: users, isLoading } = useUserSearch(query || 'a'); // Default search character to show some users
  const { startDirectChat } = useCreateConversation();

  const handleStartChat = (user: User) => {
    startDirectChat(user.id);
  };

  return (
    <AppShell>
      <div className="flex h-full w-full flex-col bg-white dark:bg-slate-900 overflow-hidden">
        <header className="flex h-16 items-center justify-between border-b border-slate-200 px-6 dark:border-slate-800">
          <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100">
            Danh bạ người dùng
          </h2>
        </header>

        <div className="flex-1 overflow-y-auto p-6 max-w-2xl space-y-4">
          <UserSearchInput value={query} onChange={setQuery} />

          {isLoading ? (
            <LoadingSkeleton count={5} />
          ) : !users || users.length === 0 ? (
            <EmptyState
              title="Không tìm thấy người dùng"
              description="Thử tìm kiếm với tên hoặc email khác"
            />
          ) : (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden divide-y divide-slate-100 dark:divide-slate-800">
              {users.map((user) => (
                <UserListItem key={user.id} user={user} onStartChat={handleStartChat} />
              ))}
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
};

export default UsersPage;

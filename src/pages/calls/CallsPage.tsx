import React from 'react';
import { AppShell } from '../../components/layout/AppShell';
import { CallHistoryItem } from '../../components/call/CallHistoryItem';
import { LoadingSkeleton } from '../../components/common/LoadingSkeleton';
import { EmptyState } from '../../components/common/EmptyState';
import { useCallHistory } from '../../features/calls/useCallHistory';
import { Phone } from 'lucide-react';

export const CallsPage: React.FC = () => {
  const { data: calls, isLoading } = useCallHistory();

  return (
    <AppShell>
      <div className="flex h-full w-full flex-col bg-white dark:bg-slate-900 overflow-hidden">
        <header className="flex h-16 items-center border-b border-slate-200 px-6 dark:border-slate-800">
          <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100">
            Lịch sử cuộc gọi
          </h2>
        </header>

        <div className="flex-1 overflow-y-auto p-4 max-w-2xl">
          {isLoading ? (
            <LoadingSkeleton count={4} />
          ) : !calls || calls.length === 0 ? (
            <EmptyState
              icon={<Phone className="h-7 w-7" />}
              title="Chưa có cuộc gọi nào"
              description="Các cuộc gọi đến, đi và gọi nhỡ sẽ được ghi lại tại đây."
            />
          ) : (
            <div className="space-y-1">
              {calls.map((call) => (
                <CallHistoryItem key={call.id} call={call} />
              ))}
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
};

export default CallsPage;

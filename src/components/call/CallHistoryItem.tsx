import React from 'react';
import { PhoneIncoming, PhoneOutgoing, PhoneMissed, Phone, Video } from 'lucide-react';
import { Avatar } from '../ui';
import { formatConversationTime, formatDuration } from '../../lib/dateFormat';
import type { Call } from '../../types/call.types';

interface CallHistoryItemProps {
  call: Call;
  onRecall?: () => void;
}

export const CallHistoryItem: React.FC<CallHistoryItemProps> = ({ call, onRecall }) => {
  const isMissed = call.status === 'missed';
  const isIncoming = call.status === 'incoming';

  const renderStatusIcon = () => {
    if (isMissed) return <PhoneMissed className="h-4 w-4 text-rose-500" />;
    if (isIncoming) return <PhoneIncoming className="h-4 w-4 text-emerald-500" />;
    return <PhoneOutgoing className="h-4 w-4 text-primary-500" />;
  };

  return (
    <div className="flex items-center justify-between p-3 border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
      <div className="flex items-center gap-3">
        <Avatar src={call.caller.avatarUrl} name={call.caller.name} size="md" />
        <div className="flex flex-col">
          <span className={`text-sm font-semibold ${isMissed ? 'text-rose-600' : 'text-slate-800 dark:text-slate-100'}`}>
            {call.caller.name}
          </span>
          <div className="flex items-center gap-1.5 text-xs text-slate-400">
            {renderStatusIcon()}
            <span>{formatConversationTime(call.startedAt)}</span>
            {call.durationSeconds && <span>({formatDuration(call.durationSeconds)})</span>}
          </div>
        </div>
      </div>

      <button
        onClick={onRecall}
        className="p-2 text-slate-400 hover:text-primary-600 dark:hover:text-primary-400 rounded-full hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
      >
        {call.type === 'video' ? <Video className="h-4 w-4" /> : <Phone className="h-4 w-4" />}
      </button>
    </div>
  );
};

import React from 'react';
import { Avatar, Badge } from '../ui';
import type { Participant } from '../../types/conversation.types';

interface MemberListProps {
  members: Participant[];
}

export const MemberList: React.FC<MemberListProps> = ({ members }) => {
  return (
    <div className="space-y-2">
      <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-2">
        Thành viên ({members.length})
      </span>
      <div className="space-y-1">
        {members.map((member) => (
          <div
            key={member.userId}
            className="flex items-center justify-between p-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            <div className="flex items-center gap-2.5 overflow-hidden">
              <Avatar
                src={member.avatarUrl}
                name={member.name}
                size="sm"
                status={member.status}
                showPresence
              />
              <span className="text-xs font-medium text-slate-800 dark:text-slate-200 truncate">
                {member.name}
              </span>
            </div>

            {member.role === 'owner' ? (
              <Badge variant="primary" className="text-[10px]">
                Trưởng nhóm
              </Badge>
            ) : member.role === 'admin' ? (
              <Badge variant="secondary" className="text-[10px]">
                Phó nhóm
              </Badge>
            ) : null}
          </div>
        ))}
      </div>
    </div>
  );
};

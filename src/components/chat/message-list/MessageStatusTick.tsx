import React from 'react';
import { Check, CheckCheck, Clock, AlertCircle } from 'lucide-react';
import type { MessageStatus } from '../../../types/message.types';

interface MessageStatusTickProps {
  status: MessageStatus;
  onRetry?: () => void;
}

export const MessageStatusTick: React.FC<MessageStatusTickProps> = ({ status, onRetry }) => {
  switch (status) {
    case 'sending':
      return <Clock className="h-3 w-3 text-white/70 animate-pulse shrink-0" />;
    case 'sent':
      return <Check className="h-3 w-3 text-white/80 shrink-0" />;
    case 'delivered':
      return <CheckCheck className="h-3 w-3 text-white/80 shrink-0" />;
    case 'read':
      return <CheckCheck className="h-3 w-3 text-sky-200 shrink-0" />;
    case 'failed':
      return (
        <button
          onClick={onRetry}
          title="Gửi thất bại. Nhấn để thử lại"
          className="text-rose-200 hover:text-white transition-colors"
        >
          <AlertCircle className="h-3.5 w-3.5" />
        </button>
      );
    default:
      return null;
  }
};

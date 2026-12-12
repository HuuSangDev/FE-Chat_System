import React from 'react';
import { Image, Video, FileText, Mic, PhoneCall } from 'lucide-react';
import type { MessageType } from '../../../types/message.types';

interface LastMessagePreviewProps {
  type?: MessageType;
  content: string;
  senderName?: string;
  isMe?: boolean;
}

export const LastMessagePreview: React.FC<LastMessagePreviewProps> = ({
  type = 'text',
  content,
  senderName,
  isMe,
}) => {
  const renderIcon = () => {
    switch (type) {
      case 'image':
        return <Image className="h-3.5 w-3.5 text-primary-500 shrink-0 mr-1" />;
      case 'video':
        return <Video className="h-3.5 w-3.5 text-primary-500 shrink-0 mr-1" />;
      case 'document':
        return <FileText className="h-3.5 w-3.5 text-amber-500 shrink-0 mr-1" />;
      case 'audio':
        return <Mic className="h-3.5 w-3.5 text-emerald-500 shrink-0 mr-1" />;
      case 'call':
        return <PhoneCall className="h-3.5 w-3.5 text-rose-500 shrink-0 mr-1" />;
      default:
        return null;
    }
  };

  if ('system' === type) {
    return (
      <div className="flex items-center text-xs italic text-slate-400 dark:text-slate-500 truncate">
        <span className="truncate">{content}</span>
      </div>
    );
  }

  const prefix = isMe ? 'Bạn: ' : senderName ? `${senderName}: ` : '';

  return (
    <div className="flex items-center text-xs text-slate-500 dark:text-slate-400 truncate">
      {renderIcon()}
      <span className="truncate">
        <span className="font-medium text-slate-600 dark:text-slate-300">{prefix}</span>
        {content}
      </span>
    </div>
  );
};

export type MessageType = 'text' | 'image' | 'video' | 'audio' | 'document' | 'call';

export type MessageStatus = 'sending' | 'sent' | 'delivered' | 'read' | 'failed';

export interface Attachment {
  id: string;
  url: string;
  fileName: string;
  fileSize: number;
  mimeType: string;
  thumbnailUrl?: string;
  duration?: number; // For audio/video in seconds
  width?: number;
  height?: number;
}

export interface Reaction {
  emoji: string;
  count: number;
  userIds: string[];
  reactedByMe: boolean;
}

export interface MessageReplyInfo {
  id: string;
  senderId: string;
  senderName: string;
  content: string;
  type: MessageType;
}

export interface MessageTranslation {
  originalText: string;
  translatedText: string;
  targetLang: string;
  isTranslated: boolean;
}

export interface Message {
  id: string;
  clientMsgId: string;
  conversationId: string;
  senderId: string;
  senderName: string;
  senderAvatar?: string;
  type: MessageType;
  content: string;
  status: MessageStatus;
  createdAt: string;
  updatedAt?: string;
  isEdited?: boolean;
  isRecalled?: boolean;
  attachments?: Attachment[];
  reactions?: Reaction[];
  replyTo?: MessageReplyInfo;
  threadCount?: number;
  threadLastReplyAt?: string;
  parentMessageId?: string; // If in thread
  translation?: MessageTranslation;
  mentions?: string[]; // user ids
}

export interface SendMessagePayload {
  conversationId: string;
  clientMsgId: string;
  content: string;
  type?: MessageType;
  replyToMessageId?: string;
  parentMessageId?: string;
  attachments?: Omit<Attachment, 'id'>[];
  mentions?: string[];
}

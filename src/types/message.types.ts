export type MessageType = 'text' | 'image' | 'video' | 'audio' | 'document' | 'call' | 'system';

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

export interface ForwardedFrom {
  messageId: string;
  senderId: string;
  conversationId: string;
  senderName?: string;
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
  seq?: number;
  isEdited?: boolean;
  isRecalled?: boolean;
  attachments?: Attachment[];
  reactions?: Reaction[];
  replyTo?: MessageReplyInfo;
  forwardedFrom?: ForwardedFrom | null;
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

// ==========================================
// Backend DTOs (Spring Boot Matching)
// ==========================================
export type BackendMessageType = 'TEXT' | 'IMAGE' | 'VIDEO' | 'AUDIO' | 'DOCUMENT' | 'CALL' | 'SYSTEM';

export interface MessageResponse {
  id: string;
  conversationId: string;
  senderId: string;
  clientMsgId: string;
  seq: number;
  type: BackendMessageType | string;
  content: string;
  replyTo?: string | null;
  edited: boolean;
  deleted: boolean;
  createdAt: string;
  updatedAt: string;
  reactions?: Reaction[];
  forwardedFrom?: ForwardedFrom | null;
  replyCount?: number;
}

export interface ForwardMessageResultItem {
  conversationId: string;
  success: boolean;
  message?: MessageResponse | null;
  error?: string | null;
}

export interface ForwardMessageResponse {
  sourceMessageId: string;
  totalRequested: number;
  successCount: number;
  failureCount: number;
  results: ForwardMessageResultItem[];
}

export interface MessageListResponse {
  items: MessageResponse[];
  nextCursor?: string | null;
  hasNext: boolean;
}

export interface DeleteMessageResponse {
  messageId: string;
  conversationId: string;
  scope: string;
  deleted: boolean;
  deletedAt: string;
}

export interface SendMessageRequest {
  clientMsgId: string;
  type: BackendMessageType;
  content: string;
  replyTo?: string;
}

export interface UpdateMessageRequest {
  content: string;
}

// ==========================================
// Mapper: MessageResponse -> Message
// ==========================================
export function mapMessageResponseToMessage(res: MessageResponse): Message {
  const isDeleted = Boolean(res.deleted);
  const typeStr = (res.type || 'TEXT').toLowerCase() as MessageType;

  return {
    id: res.id,
    clientMsgId: res.clientMsgId || res.id,
    conversationId: res.conversationId,
    senderId: res.senderId,
    senderName: res.senderId === 'me' ? 'Tôi' : '',
    type: typeStr,
    content: isDeleted ? 'Tin nhắn đã được thu hồi' : res.content,
    status: 'sent',
    seq: res.seq,
    isEdited: Boolean(res.edited),
    isRecalled: isDeleted,
    createdAt: res.createdAt,
    updatedAt: res.updatedAt,
    reactions: Array.isArray(res.reactions) ? res.reactions : undefined,
    forwardedFrom: res.forwardedFrom ?? null,
    threadCount: res.replyCount ?? 0,
    replyTo: res.replyTo
      ? {
          id: res.replyTo,
          senderId: '',
          senderName: '',
          content: '',
          type: 'text',
        }
      : undefined,
  };
}

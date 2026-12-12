import type { Message, MessageStatus, Reaction } from './message.types';
import type { UserStatus } from './user.types';
import type { CallType } from './call.types';
import type {
  ConversationDetailResponse,
  ConversationMemberResponse,
  DeleteConversationResponse,
} from './conversation.types';

export type SocketEventType =
  | 'MESSAGE_NEW'
  | 'MESSAGE_STATUS'
  | 'MESSAGE_EDITED'
  | 'MESSAGE_RECALLED'
  | 'REACTION_UPDATED'
  | 'TYPING'
  | 'PRESENCE_CHANGED'
  | 'UNREAD_UPDATED'
  | 'CONVERSATION_UPDATED'
  | 'CONVERSATION_DISBANDED'
  | 'MEMBER_ADDED'
  | 'MEMBER_REMOVED'
  | 'MEMBER_UPDATED'
  | 'MESSAGE_READ'
  | 'CALL_INCOMING'
  | 'CALL_ACCEPTED'
  | 'CALL_REJECTED'
  | 'CALL_ENDED';

export interface BaseSocketPayload {
  timestamp: string;
}

export interface MessageNewEvent extends BaseSocketPayload {
  type: 'MESSAGE_NEW';
  conversationId: string;
  message: Message;
}

export interface MessageStatusEvent extends BaseSocketPayload {
  type: 'MESSAGE_STATUS';
  conversationId: string;
  messageId: string;
  clientMsgId?: string;
  status: MessageStatus;
  userId: string;
}

export interface MessageEditedEvent extends BaseSocketPayload {
  type: 'MESSAGE_EDITED';
  conversationId: string;
  messageId: string;
  content: string;
  updatedAt: string;
}

export interface MessageRecalledEvent extends BaseSocketPayload {
  type: 'MESSAGE_RECALLED';
  conversationId: string;
  messageId: string;
}

export interface ReactionUpdatedEvent extends BaseSocketPayload {
  type: 'REACTION_UPDATED';
  conversationId: string;
  messageId: string;
  reactions: Reaction[];
}

export interface TypingEvent extends BaseSocketPayload {
  type: 'TYPING';
  conversationId: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  isTyping: boolean;
}

export interface PresenceChangedEvent extends BaseSocketPayload {
  type: 'PRESENCE_CHANGED';
  userId: string;
  status: UserStatus;
  lastActiveAt: string;
}

export interface UnreadUpdatedEvent extends BaseSocketPayload {
  type: 'UNREAD_UPDATED';
  conversationId: string;
  unreadCount: number;
}

export interface ConversationUpdatedEvent extends BaseSocketPayload {
  type: 'CONVERSATION_UPDATED';
  conversationId: string;
  detail: ConversationDetailResponse;
}

export interface ConversationDisbandedEvent extends BaseSocketPayload {
  type: 'CONVERSATION_DISBANDED';
  conversationId: string;
  payload: DeleteConversationResponse;
}

export interface MemberAddedEvent extends BaseSocketPayload {
  type: 'MEMBER_ADDED';
  event?: string;
  conversationId: string;
  addedBy: string;
  added: ConversationMemberResponse[];
  totalMembers: number;
}

export interface MemberRemovedEvent extends BaseSocketPayload {
  type: 'MEMBER_REMOVED';
  event?: string;
  conversationId: string;
  removedUserId: string;
  removedBy: string;
  reason: 'REMOVED' | 'LEFT' | string;
  newOwnerId?: string;
  totalMembers: number;
}

export interface MemberUpdatedEvent extends BaseSocketPayload {
  type: 'MEMBER_UPDATED';
  event?: string;
  conversationId: string;
  userId: string;
  role: 'OWNER' | 'ADMIN' | 'MEMBER';
  previousOwnerId?: string;
  previousOwnerRole?: 'OWNER' | 'ADMIN' | 'MEMBER';
  updatedBy: string;
}

export interface MessageReadEvent extends BaseSocketPayload {
  type: 'MESSAGE_READ';
  event?: string;
  conversationId: string;
  userId: string;
  lastReadSeq: number;
  unreadCount: number;
}

export interface CallIncomingEvent extends BaseSocketPayload {
  type: 'CALL_INCOMING';
  callId: string;
  callerId: string;
  callerName: string;
  callerAvatar?: string;
  callType: CallType;
  conversationId?: string;
}

export interface CallEndedEvent extends BaseSocketPayload {
  type: 'CALL_ENDED';
  callId: string;
  reason: 'rejected' | 'hungup' | 'busy' | 'timeout';
}

export type SocketEvent =
  | MessageNewEvent
  | MessageStatusEvent
  | MessageEditedEvent
  | MessageRecalledEvent
  | ReactionUpdatedEvent
  | TypingEvent
  | PresenceChangedEvent
  | UnreadUpdatedEvent
  | ConversationUpdatedEvent
  | ConversationDisbandedEvent
  | MemberAddedEvent
  | MemberRemovedEvent
  | MemberUpdatedEvent
  | MessageReadEvent
  | CallIncomingEvent
  | CallEndedEvent;

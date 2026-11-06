import type { MessageType } from './message.types';
import type { UserStatus } from './user.types';

// ==========================================
// Frontend Domain Models (UI Compatibility)
// ==========================================
export type ConversationType = 'direct' | 'group';

export interface Participant {
  userId: string;
  name: string;
  avatarUrl?: string;
  status: UserStatus;
  role: 'owner' | 'admin' | 'member';
  lastSeenAt?: string;
}

export interface LastMessagePreview {
  id: string;
  senderId: string;
  senderName: string;
  content: string;
  type: MessageType;
  createdAt: string;
  status?: 'sending' | 'sent' | 'delivered' | 'read' | 'failed';
}

export interface Conversation {
  id: string;
  type: ConversationType;
  title: string;
  avatarUrl?: string;
  isOnline?: boolean;
  participants: Participant[];
  lastMessage?: LastMessagePreview;
  unreadCount: number;
  unreadMentionsCount: number;
  isPinned?: boolean;
  isMuted?: boolean;
  updatedAt: string;
  createdAt: string;
  description?: string;
  myRole?: 'owner' | 'admin' | 'member';
}

export interface CreateGroupPayload {
  title: string;
  memberIds: string[];
  avatarUrl?: string;
  description?: string;
}

// ==========================================
// Backend DTO Models (Spring Boot Matching)
// ==========================================
export type BackendConversationType = 'DIRECT' | 'GROUP';
export type BackendParticipantRole = 'OWNER' | 'ADMIN' | 'MEMBER';

export interface LastMessageResponse {
  messageId: string;
  seq: number;
  senderId: string;
  contentPreview: string;
  type: string;
  createdAt: string;
}

export interface OtherUserResponse {
  userId: string;
  displayName: string;
  avatar?: string;
  online?: boolean;
}

export interface ConversationSettingsResponse {
  muted?: boolean;
  pinned?: boolean;
  archived?: boolean;
}

export interface ConversationParticipantResponse {
  userId: string;
  role: BackendParticipantRole;
  joinedAt: string;
}

export interface ConversationSummaryResponse {
  id: string;
  type: BackendConversationType;
  name: string;
  avatar?: string;
  lastMessage?: LastMessageResponse;
  unreadCount: number;
  muted: boolean;
  pinned: boolean;
  archived: boolean;
  myRole: BackendParticipantRole;
  lastMessageAt?: string;
}

export interface ConversationListResponse {
  items: ConversationSummaryResponse[];
  nextCursor?: string | null;
  hasNext: boolean;
}

export interface ConversationDetailResponse {
  id: string;
  type: BackendConversationType;
  otherUser?: OtherUserResponse;
  name?: string;
  avatar?: string;
  description?: string;
  memberCount: number;
  myRole: BackendParticipantRole;
  settings?: ConversationSettingsResponse;
  lastReadSeq: number;
  lastSeq: number;
  createdAt: string;
}

export interface ConversationResponse {
  id: string;
  type: BackendConversationType;
  name?: string;
  avatar?: string;
  createdBy: string;
  participants: ConversationParticipantResponse[];
  lastMessage?: LastMessageResponse;
  createdAt: string;
  updatedAt: string;
}

export interface DeleteConversationResponse {
  conversationId: string;
  type: BackendConversationType;
  action: 'HIDDEN' | 'DISBANDED';
  hidden: boolean;
  deleted: boolean;
}

export interface CreateConversationRequest {
  memberIds?: string[];
  userId?: string;
  type?: BackendConversationType;
  name?: string;
  avatar?: string;
}

export interface UpdateGroupConversationRequest {
  name?: string;
  avatar?: string;
  description?: string;
}

// ==========================================
// Mappers: Backend DTO -> Frontend Domain
// ==========================================
export function mapConversationSummaryToConversation(item: ConversationSummaryResponse): Conversation {
  return {
    id: item.id,
    type: item.type.toLowerCase() as ConversationType,
    title: item.name || 'Cuộc trò chuyện',
    avatarUrl: item.avatar,
    isOnline: false,
    participants: [],
    lastMessage: item.lastMessage
      ? {
          id: item.lastMessage.messageId,
          senderId: item.lastMessage.senderId,
          senderName: '',
          content: item.lastMessage.contentPreview,
          type: (item.lastMessage.type.toLowerCase() as MessageType) || 'text',
          createdAt: item.lastMessage.createdAt,
          status: 'read',
        }
      : undefined,
    unreadCount: item.unreadCount || 0,
    unreadMentionsCount: 0,
    isPinned: item.pinned,
    isMuted: item.muted,
    updatedAt: item.lastMessageAt || item.lastMessage?.createdAt || new Date().toISOString(),
    createdAt: item.lastMessageAt || new Date().toISOString(),
    myRole: item.myRole?.toLowerCase() as 'owner' | 'admin' | 'member',
  };
}

export function mapConversationDetailToConversation(detail: ConversationDetailResponse): Conversation {
  const isDirect = detail.type === 'DIRECT';
  const title = isDirect ? detail.otherUser?.displayName || 'Trò chuyện' : detail.name || 'Nhóm chat';
  const avatarUrl = isDirect ? detail.otherUser?.avatar : detail.avatar;
  const isOnline = isDirect ? detail.otherUser?.online : false;

  return {
    id: detail.id,
    type: detail.type.toLowerCase() as ConversationType,
    title,
    avatarUrl,
    isOnline,
    description: detail.description,
    participants: detail.otherUser
      ? [
          {
            userId: detail.otherUser.userId,
            name: detail.otherUser.displayName,
            avatarUrl: detail.otherUser.avatar,
            status: detail.otherUser.online ? 'online' : 'offline',
            role: 'member',
          },
        ]
      : [],
    unreadCount: Math.max(0, (detail.lastSeq || 0) - (detail.lastReadSeq || 0)),
    unreadMentionsCount: 0,
    isPinned: detail.settings?.pinned ?? false,
    isMuted: detail.settings?.muted ?? false,
    updatedAt: detail.createdAt,
    createdAt: detail.createdAt,
    myRole: detail.myRole?.toLowerCase() as 'owner' | 'admin' | 'member',
  };
}

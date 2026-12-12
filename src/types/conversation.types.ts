import type { MessageType } from './message.types';
import type { UserStatus } from './user.types';

// ==========================================
// Frontend Domain Models (UI Compatibility)
// ==========================================
export type ConversationType = 'direct' | 'group';

export interface Participant {
  userId: string;
  username?: string;
  name: string;
  avatarUrl?: string;
  status: UserStatus;
  role: 'owner' | 'admin' | 'member';
  joinedAt?: string;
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
  mutedUntil?: string | null;
  isArchived?: boolean;
  updatedAt: string;
  createdAt: string;
  description?: string;
  myRole?: 'owner' | 'admin' | 'member';
  memberCount?: number;
  addMemberPolicy?: AddMemberPolicy;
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
export type AddMemberPolicy = 'ADMIN_ONLY' | 'ALL_MEMBERS';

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
  mutedUntil?: string | null;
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
  mutedUntil?: string | null;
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
  addMemberPolicy?: AddMemberPolicy;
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
  addMemberPolicy?: AddMemberPolicy;
}

export interface AddMembersRequest {
  userIds: string[];
}

export interface SkippedMemberResponse {
  userId: string;
  reason: string;
}

export interface ConversationMemberResponse {
  userId: string;
  username?: string;
  displayName?: string;
  avatar?: string;
  role: BackendParticipantRole;
  joinedAt: string;
  online: boolean;
}

export interface AddMembersResponse {
  added: ConversationMemberResponse[];
  skipped: SkippedMemberResponse[];
  totalMembers: number;
}

export interface ConversationMemberListResponse {
  items: ConversationMemberResponse[];
  nextCursor?: string | null;
  hasNext: boolean;
  totalCount: number;
}

export interface RemoveMemberResponse {
  conversationId: string;
  removedUserId: string;
  totalMembers: number;
  leftAt: string;
}

export interface UpdateMemberRoleRequest {
  role: BackendParticipantRole;
}

export interface UpdateMemberRoleResponse {
  conversationId: string;
  userId: string;
  role: BackendParticipantRole;
  previousOwnerId?: string;
  previousOwnerRole?: BackendParticipantRole;
  updatedAt: string;
}

export interface LeaveGroupRequest {
  newOwnerId?: string;
}

export interface LeaveGroupResponse {
  conversationId: string;
  left: boolean;
  groupDeleted: boolean;
  newOwnerId?: string;
  remainingMembers: number;
  leftAt: string;
}

export interface MarkReadRequest {
  upToSeq?: number;
}

export interface MarkReadResponse {
  conversationId: string;
  lastReadSeq: number;
  unreadCount: number;
}

export interface MuteConversationRequest {
  muted: boolean;
  mutedUntil?: string | null;
}

export interface PinConversationRequest {
  pinned: boolean;
}

export interface ArchiveConversationRequest {
  archived: boolean;
}

export function mapConversationMemberToParticipant(item: ConversationMemberResponse): Participant {
  return {
    userId: item.userId,
    username: item.username,
    name: item.displayName || item.username || `User ${item.userId}`,
    avatarUrl: item.avatar,
    status: item.online ? 'online' : 'offline',
    role: (item.role?.toLowerCase() as 'owner' | 'admin' | 'member') ?? 'member',
    joinedAt: item.joinedAt,
  };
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
    mutedUntil: item.mutedUntil ?? null,
    isArchived: item.archived,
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
    mutedUntil: detail.settings?.mutedUntil ?? null,
    isArchived: detail.settings?.archived ?? false,
    updatedAt: detail.createdAt,
    createdAt: detail.createdAt,
    myRole: detail.myRole?.toLowerCase() as 'owner' | 'admin' | 'member',
    memberCount: detail.memberCount,
    addMemberPolicy: detail.addMemberPolicy ?? 'ADMIN_ONLY',
  };
}

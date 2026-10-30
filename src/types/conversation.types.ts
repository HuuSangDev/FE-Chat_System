import type { MessageType } from './message.types';
import type { UserStatus } from './user.types';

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
}

export interface CreateGroupPayload {
  title: string;
  memberIds: string[];
  avatarUrl?: string;
  description?: string;
}

export type CallType = 'audio' | 'video';
export type CallStatus = 'incoming' | 'outgoing' | 'missed' | 'declined' | 'completed' | 'busy';

export interface CallParticipant {
  userId: string;
  name: string;
  avatarUrl?: string;
}

export interface Call {
  id: string;
  conversationId?: string;
  type: CallType;
  status: CallStatus;
  caller: CallParticipant;
  receiver: CallParticipant;
  startedAt: string;
  endedAt?: string;
  durationSeconds?: number;
}

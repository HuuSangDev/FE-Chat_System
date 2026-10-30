export type UserStatus = 'online' | 'offline' | 'away' | 'busy';

export interface User {
  id: string;
  email: string;
  name: string;
  avatarUrl?: string;
  status: UserStatus;
  customStatus?: string;
  lastActiveAt?: string;
  bio?: string;
  phoneNumber?: string;
  createdAt: string;
}

export interface UserPresence {
  userId: string;
  status: UserStatus;
  lastActiveAt: string;
}

export interface UserProfile extends User {
  themePreference?: 'light' | 'dark' | 'system';
  languagePreference?: 'vi' | 'en';
  notificationEnabled?: boolean;
}

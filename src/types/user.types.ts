export type UserStatus = 'online' | 'offline' | 'away' | 'busy';
export type BackendUserStatus = 'ACTIVE' | 'INACTIVE' | 'BLOCKED' | 'PENDING';

export interface UserResponse {
  id: string;
  username: string;
  email: string;
  displayName: string;
  avatar?: string;
  status: BackendUserStatus;
  isActive: boolean;
  roles: string[];
  createdAt: string;
  updatedAt?: string;
}

export interface UserCreationRequest {
  username: string;
  email: string;
  password: string;
  displayName?: string;
  avatar?: string;
}

export interface UserUpdateRequest {
  displayName?: string;
  avatar?: string;
  status?: BackendUserStatus;
  isActive?: boolean;
}

export interface ChangePasswordRequest {
  oldPassword: string;
  newPassword: string;
}

export interface User {
  id: string;
  email: string;
  name: string;
  username?: string;
  displayName?: string;
  avatarUrl?: string;
  avatar?: string;
  status: UserStatus;
  customStatus?: string;
  lastActiveAt?: string;
  bio?: string;
  phoneNumber?: string;
  roles?: string[];
  isActive?: boolean;
  createdAt: string;
  updatedAt?: string;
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

export function mapUserResponseToUser(res: UserResponse): User {
  return {
    id: res.id,
    email: res.email,
    username: res.username,
    displayName: res.displayName || res.username,
    name: res.displayName || res.username,
    avatar: res.avatar,
    avatarUrl: res.avatar,
    status: res.isActive ? 'online' : 'offline',
    roles: res.roles,
    isActive: res.isActive,
    createdAt: res.createdAt,
    updatedAt: res.updatedAt,
  };
}

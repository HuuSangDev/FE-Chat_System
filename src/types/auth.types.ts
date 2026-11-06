import type { AuthTokens } from './api.types';
import type { UserResponse } from './user.types';

export interface LoginRequest {
  username: string;
  password: string;
}

export interface AuthenticationResponse {
  accessToken: string;
  refreshToken: string;
  authenticated: boolean;
  expiryTime: string;
}

export interface RefreshTokenRequest {
  refreshToken: string;
}

export interface IntrospectRequest {
  token: string;
}

export interface IntrospectResponse {
  valid: boolean;
}

export interface LogoutRequest {
  token?: string;
}

export interface LoginResultData {
  tokens: AuthTokens;
  user: UserResponse;
}


export interface ApiResponse<T> {
  code?: number;
  message?: string;
  result?: T;
  data: T;
  success?: boolean;
  timestamp?: string;
}

export interface ApiError {
  code: string | number;
  message: string;
  fieldErrors?: Record<string, string>;
  status: number;
}

export interface CursorPaginationParams {
  cursor?: string | null;
  limit?: number;
}

export interface CursorPaginatedResponse<T> {
  items: T[];
  nextCursor: string | null;
  hasMore: boolean;
  total?: number;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken?: string;
  expiresIn?: number;
}

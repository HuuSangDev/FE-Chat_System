export const ENV = {
  API_URL: import.meta.env.VITE_API_URL || 'http://localhost:8080/api/v1',
  WS_URL: import.meta.env.VITE_WS_URL || 'ws://localhost:8080/ws',
  MOCK_ENABLED: import.meta.env.VITE_MOCK_ENABLED !== 'false',
} as const;

export const STORAGE_KEYS = {
  ACCESS_TOKEN: 'cs_access_token',
  REFRESH_TOKEN: 'cs_refresh_token',
  USER: 'cs_user_data',
  THEME: 'cs_theme_mode',
  LANGUAGE: 'cs_language',
  DRAFT_MESSAGES: 'cs_draft_messages',
} as const;

export const CHAT_CONFIG = {
  DEFAULT_PAGE_SIZE: 30,
  MAX_MESSAGE_LENGTH: 5000,
  MAX_FILE_SIZE_BYTES: 50 * 1024 * 1024, // 50MB
  TYPING_TIMEOUT_MS: 3000,
  TYPING_DEBOUNCE_MS: 500,
  HEARTBEAT_INTERVAL_MS: 20000,
  RECONNECT_BASE_DELAY_MS: 1000,
  RECONNECT_MAX_DELAY_MS: 15000,
  MAX_RECONNECT_ATTEMPTS: 10,
} as const;

export const SUPPORTED_LOCALES = ['vi', 'en'] as const;
export type SupportedLocale = (typeof SUPPORTED_LOCALES)[number];

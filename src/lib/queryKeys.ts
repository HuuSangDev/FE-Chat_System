export const queryKeys = {
  auth: {
    all: ['auth'] as const,
    profile: () => [...queryKeys.auth.all, 'profile'] as const,
  },
  conversations: {
    all: ['conversations'] as const,
    list: (filter?: string) => [...queryKeys.conversations.all, 'list', filter ?? 'all'] as const,
    detail: (id: string) => [...queryKeys.conversations.all, 'detail', id] as const,
    members: (id: string) => [...queryKeys.conversations.all, 'members', id] as const,
  },
  messages: {
    all: ['messages'] as const,
    infinite: (conversationId: string) => [...queryKeys.messages.all, 'infinite', conversationId] as const,
    thread: (messageId: string) => [...queryKeys.messages.all, 'thread', messageId] as const,
  },
  users: {
    all: ['users'] as const,
    search: (query: string) => [...queryKeys.users.all, 'search', query] as const,
    detail: (userId: string) => [...queryKeys.users.all, 'detail', userId] as const,
  },
  calls: {
    all: ['calls'] as const,
    history: () => [...queryKeys.calls.all, 'history'] as const,
  },
} as const;

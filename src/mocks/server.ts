import { setupServer } from 'msw/node';
import { authHandlers } from './handlers/auth.handlers';
import { conversationHandlers } from './handlers/conversation.handlers';
import { messageHandlers } from './handlers/message.handlers';
import { userHandlers } from './handlers/user.handlers';

export const server = setupServer(
  ...authHandlers,
  ...conversationHandlers,
  ...messageHandlers,
  ...userHandlers,
);

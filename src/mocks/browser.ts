import { setupWorker } from 'msw/browser';
import { authHandlers } from './handlers/auth.handlers';
import { conversationHandlers } from './handlers/conversation.handlers';
import { messageHandlers } from './handlers/message.handlers';
import { userHandlers } from './handlers/user.handlers';

export const worker = setupWorker(
  ...authHandlers,
  ...conversationHandlers,
  ...messageHandlers,
  ...userHandlers,
);

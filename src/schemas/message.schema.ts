import { z } from 'zod';
import { CHAT_CONFIG } from '../lib/constants';

export const sendMessageSchema = z.object({
  content: z
    .string()
    .trim()
    .max(CHAT_CONFIG.MAX_MESSAGE_LENGTH, { message: 'chat.validation.messageTooLong' }),
  conversationId: z.string().min(1, { message: 'chat.validation.conversationRequired' }),
  clientMsgId: z.string().min(1),
  replyToMessageId: z.string().optional(),
  parentMessageId: z.string().optional(),
});

export type SendMessageFormData = z.infer<typeof sendMessageSchema>;

export const editMessageSchema = z.object({
  messageId: z.string().min(1),
  content: z
    .string()
    .trim()
    .min(1, { message: 'chat.validation.messageRequired' })
    .max(CHAT_CONFIG.MAX_MESSAGE_LENGTH, { message: 'chat.validation.messageTooLong' }),
});

export type EditMessageFormData = z.infer<typeof editMessageSchema>;

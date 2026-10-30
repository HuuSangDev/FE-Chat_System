import { describe, it, expect } from 'vitest';
import { loginSchema, registerSchema } from '../schemas/auth.schema';
import { sendMessageSchema } from '../schemas/message.schema';
import { createGroupSchema } from '../schemas/group.schema';

describe('Zod Schemas Validation Tests', () => {
  describe('loginSchema', () => {
    it('should validate valid email and password', () => {
      const result = loginSchema.safeParse({
        email: 'user@example.com',
        password: 'password123',
        rememberMe: true,
      });
      expect(result.success).toBe(true);
    });

    it('should fail with invalid email', () => {
      const result = loginSchema.safeParse({
        email: 'invalid-email',
        password: 'password123',
      });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0]?.message).toBe('auth.validation.emailInvalid');
      }
    });

    it('should fail with short password', () => {
      const result = loginSchema.safeParse({
        email: 'user@example.com',
        password: '123',
      });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0]?.message).toBe('auth.validation.passwordMin');
      }
    });
  });

  describe('registerSchema', () => {
    it('should validate valid register data', () => {
      const result = registerSchema.safeParse({
        name: 'Nguyen Van A',
        email: 'a@example.com',
        password: 'Password123',
        confirmPassword: 'Password123',
      });
      expect(result.success).toBe(true);
    });

    it('should fail if passwords do not match', () => {
      const result = registerSchema.safeParse({
        name: 'Nguyen Van A',
        email: 'a@example.com',
        password: 'Password123',
        confirmPassword: 'DifferentPassword123',
      });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0]?.message).toBe('auth.validation.passwordMismatch');
      }
    });
  });

  describe('sendMessageSchema', () => {
    it('should accept message within length limit', () => {
      const result = sendMessageSchema.safeParse({
        content: 'Hello world',
        conversationId: 'conv-1',
        clientMsgId: 'cmsg-1',
      });
      expect(result.success).toBe(true);
    });

    it('should fail if conversationId is missing', () => {
      const result = sendMessageSchema.safeParse({
        content: 'Hello',
        conversationId: '',
        clientMsgId: 'cmsg-1',
      });
      expect(result.success).toBe(false);
    });
  });

  describe('createGroupSchema', () => {
    it('should fail if no member is selected', () => {
      const result = createGroupSchema.safeParse({
        title: 'New Group',
        memberIds: [],
      });
      expect(result.success).toBe(false);
    });

    it('should pass if title and members are valid', () => {
      const result = createGroupSchema.safeParse({
        title: 'Dev Team',
        memberIds: ['user-1', 'user-2'],
      });
      expect(result.success).toBe(true);
    });
  });
});

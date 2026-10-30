import { z } from 'zod';

export const loginSchema = z.object({
  email: z
    .string()
    .min(1, { message: 'auth.validation.emailRequired' })
    .email({ message: 'auth.validation.emailInvalid' }),
  password: z
    .string()
    .min(6, { message: 'auth.validation.passwordMin' }),
  rememberMe: z.boolean().default(false),
});

export type LoginFormData = z.infer<typeof loginSchema>;

export const registerSchema = z
  .object({
    name: z
      .string()
      .min(2, { message: 'auth.validation.nameMin' })
      .max(50, { message: 'auth.validation.nameMax' }),
    email: z
      .string()
      .min(1, { message: 'auth.validation.emailRequired' })
      .email({ message: 'auth.validation.emailInvalid' }),
    password: z
      .string()
      .min(8, { message: 'auth.validation.passwordLength' })
      .regex(/[A-Z]/, { message: 'auth.validation.passwordUppercase' })
      .regex(/[0-9]/, { message: 'auth.validation.passwordNumber' }),
    confirmPassword: z.string().min(1, { message: 'auth.validation.confirmPasswordRequired' }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'auth.validation.passwordMismatch',
    path: ['confirmPassword'],
  });

export type RegisterFormData = z.infer<typeof registerSchema>;

export const forgotPasswordSchema = z.object({
  email: z
    .string()
    .min(1, { message: 'auth.validation.emailRequired' })
    .email({ message: 'auth.validation.emailInvalid' }),
});

export type ForgotPasswordFormData = z.infer<typeof forgotPasswordSchema>;

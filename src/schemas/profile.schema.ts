import { z } from 'zod';

export const updateProfileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, { message: 'profile.validation.nameMin' })
    .max(50, { message: 'profile.validation.nameMax' }),
  bio: z.string().max(200).optional(),
  phoneNumber: z.string().optional(),
  avatarUrl: z.string().optional(),
});

export type UpdateProfileFormData = z.infer<typeof updateProfileSchema>;

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, { message: 'profile.validation.currentPasswordRequired' }),
    newPassword: z
      .string()
      .min(8, { message: 'auth.validation.passwordLength' })
      .regex(/[A-Z]/, { message: 'auth.validation.passwordUppercase' })
      .regex(/[0-9]/, { message: 'auth.validation.passwordNumber' }),
    confirmPassword: z.string().min(1, { message: 'auth.validation.confirmPasswordRequired' }),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'auth.validation.passwordMismatch',
    path: ['confirmPassword'],
  });

export type ChangePasswordFormData = z.infer<typeof changePasswordSchema>;

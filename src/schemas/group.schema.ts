import { z } from 'zod';

export const createGroupSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, { message: 'group.validation.titleMin' })
    .max(100, { message: 'group.validation.titleMax' }),
  description: z.string().max(250).optional(),
  memberIds: z
    .array(z.string())
    .min(1, { message: 'group.validation.membersMin' }),
  avatarUrl: z.string().optional(),
});

export type CreateGroupFormData = z.infer<typeof createGroupSchema>;

export const updateGroupSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, { message: 'group.validation.titleMin' })
    .max(100, { message: 'group.validation.titleMax' })
    .optional(),
  description: z.string().max(250).optional(),
  avatarUrl: z.string().optional(),
});

export type UpdateGroupFormData = z.infer<typeof updateGroupSchema>;

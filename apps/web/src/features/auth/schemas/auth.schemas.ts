import { z } from 'zod';
import type { AuthCopy } from '@/features/auth/data/auth.i18n';

export const PASSWORD_POLICY_REGEX = /^(?=.*[A-Za-z])(?=.*\d).{8,128}$/;

export function createLoginSchema(copy: AuthCopy) {
  return z.object({
    email: z.string().trim().email(copy.validation.emailInvalid).max(255),
    password: z.string().min(1, copy.validation.passwordRequired).max(128),
  });
}

export function createRegisterSchema(copy: AuthCopy) {
  return z
    .object({
      fullName: z
        .string()
        .trim()
        .min(2, copy.validation.fullNameMin)
        .max(120, copy.validation.fullNameMax),
      email: z.string().trim().email(copy.validation.emailInvalid).max(255),
      password: z
        .string()
        .min(8, copy.validation.passwordPolicy)
        .max(128, copy.validation.passwordPolicy)
        .regex(PASSWORD_POLICY_REGEX, copy.validation.passwordPolicy),
      confirmPassword: z.string().min(1, copy.validation.passwordRequired),
    })
    .refine((data) => data.password === data.confirmPassword, {
      message: copy.validation.confirmMismatch,
      path: ['confirmPassword'],
    });
}

export type LoginFormValues = z.infer<ReturnType<typeof createLoginSchema>>;
export type RegisterFormValues = z.infer<ReturnType<typeof createRegisterSchema>>;

// Auth contracts shared by the client and server. Both sides validate against the
// same Zod schemas so the form and the API enforce identical rules.
import { z } from 'zod';

/** The two account roles. New accounts default to `customer` (see the User model). */
export const USER_ROLES = ['customer', 'admin'] as const;
export type UserRole = (typeof USER_ROLES)[number];

/** Signup payload: what a new account provides. */
export const SignupSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(80, 'Name is too long'),
  email: z.string().trim().toLowerCase().email('Enter a valid email'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});
export type SignupInput = z.infer<typeof SignupSchema>;

/** Login payload. */
export const LoginSchema = z.object({
  email: z.string().trim().toLowerCase().email('Enter a valid email'),
  password: z.string().min(1, 'Password is required'),
});
export type LoginInput = z.infer<typeof LoginSchema>;

/**
 * The user shape safe to expose over the API and hold on the client.
 * Never includes the password hash.
 */
export interface PublicUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

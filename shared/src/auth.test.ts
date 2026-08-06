import { describe, expect, it } from '@jest/globals';

import { LoginSchema, SignupSchema, USER_ROLES } from './auth.js';

describe('SignupSchema', () => {
  const valid = { name: 'Ada Lovelace', email: 'ada@example.com', password: 'secret12' };

  it('accepts a valid payload', () => {
    const result = SignupSchema.safeParse(valid);
    expect(result.success).toBe(true);
  });

  it('trims the name and lowercases + trims the email', () => {
    const parsed = SignupSchema.parse({
      name: '  Ada Lovelace  ',
      email: '  Ada@Example.COM ',
      password: 'secret12',
    });
    expect(parsed.name).toBe('Ada Lovelace');
    expect(parsed.email).toBe('ada@example.com');
  });

  it('rejects an empty name with the field message', () => {
    const result = SignupSchema.safeParse({ ...valid, name: '   ' });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.message).toBe('Name is required');
    }
  });

  it('rejects a name longer than 80 characters', () => {
    const result = SignupSchema.safeParse({ ...valid, name: 'a'.repeat(81) });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.message).toBe('Name is too long');
    }
  });

  it('rejects an invalid email', () => {
    const result = SignupSchema.safeParse({ ...valid, email: 'not-an-email' });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.message).toBe('Enter a valid email');
    }
  });

  it('rejects a password shorter than 8 characters', () => {
    const result = SignupSchema.safeParse({ ...valid, password: 'short' });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.message).toBe('Password must be at least 8 characters');
    }
  });

  it('does not accept a role from input', () => {
    const parsed = SignupSchema.parse({ ...valid, role: 'admin' } as never);
    expect('role' in parsed).toBe(false);
  });
});

describe('LoginSchema', () => {
  it('accepts a valid payload and normalizes the email', () => {
    const parsed = LoginSchema.parse({ email: ' User@Example.com ', password: 'x' });
    expect(parsed.email).toBe('user@example.com');
    expect(parsed.password).toBe('x');
  });

  it('rejects an invalid email', () => {
    const result = LoginSchema.safeParse({ email: 'nope', password: 'x' });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.message).toBe('Enter a valid email');
    }
  });

  it('rejects an empty password (unlike signup, no length rule)', () => {
    const result = LoginSchema.safeParse({ email: 'user@example.com', password: '' });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.message).toBe('Password is required');
    }
  });
});

describe('USER_ROLES', () => {
  it('is exactly customer and admin', () => {
    expect(USER_ROLES).toEqual(['customer', 'admin']);
  });
});

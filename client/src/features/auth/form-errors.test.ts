import { describe, expect, it } from '@jest/globals';
import { z } from 'zod';

import { SignupSchema } from '@kicks/shared';

import { fieldErrorsFromZod } from './form-errors.js';

describe('fieldErrorsFromZod', () => {
  it('maps each failing field to its message', () => {
    const result = SignupSchema.safeParse({ name: '', email: 'nope', password: 'short' });
    expect(result.success).toBe(false);
    if (result.success) return;

    const fields = fieldErrorsFromZod(result.error);
    expect(fields).toEqual({
      name: 'Name is required',
      email: 'Enter a valid email',
      password: 'Password must be at least 8 characters',
    });
  });

  it('keeps the first message when a field has multiple issues', () => {
    const schema = z.object({
      password: z.string().min(8, 'Too short').regex(/\d/, 'Needs a digit'),
    });
    const result = schema.safeParse({ password: 'ab' });
    expect(result.success).toBe(false);
    if (result.success) return;

    expect(fieldErrorsFromZod(result.error).password).toBe('Too short');
  });

  it('files a root-level (empty path) issue under "_"', () => {
    const schema = z.object({ a: z.number() }).refine(() => false, 'Form is invalid');
    const result = schema.safeParse({ a: 1 });
    expect(result.success).toBe(false);
    if (result.success) return;

    expect(fieldErrorsFromZod(result.error)._).toBe('Form is invalid');
  });

  it('returns an empty map when there are no issues to map', () => {
    const empty = new z.ZodError([]);
    expect(fieldErrorsFromZod(empty)).toEqual({});
  });
});

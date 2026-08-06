import type { NextFunction, Request, Response } from 'express';
import { describe, expect, it, jest } from '@jest/globals';
import { z } from 'zod';

import { validate } from './validate.js';

const schema = z.object({
  email: z.string().email('Enter a valid email'),
  password: z.string().min(1, 'Password is required'),
});

function mockRes() {
  const res = {
    status: jest.fn(() => res),
    json: jest.fn(() => res),
  };
  return res as unknown as Response & { status: jest.Mock; json: jest.Mock };
}

describe('validate', () => {
  it('calls next and replaces req.body with the parsed value on success', () => {
    const req = { body: { email: 'ada@example.com', password: 'secret' } } as Request;
    const res = mockRes();
    const next = jest.fn() as NextFunction;

    validate(schema)(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(res.status).not.toHaveBeenCalled();
    expect(req.body).toEqual({ email: 'ada@example.com', password: 'secret' });
  });

  it('returns a 400 with per-field messages and does not call next on failure', () => {
    const req = { body: { email: 'nope', password: '' } } as Request;
    const res = mockRes();
    const next = jest.fn() as NextFunction;

    validate(schema)(req, res, next);

    expect(next).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      error: {
        message: 'Validation failed',
        fields: { email: 'Enter a valid email', password: 'Password is required' },
      },
    });
  });

  it('keeps the first message per field', () => {
    const req = { body: {} } as Request;
    const res = mockRes();
    const next = jest.fn() as NextFunction;

    validate(schema)(req, res, next);

    const payload = res.json.mock.calls[0]?.[0] as {
      error: { fields: Record<string, string> };
    };
    expect(Object.keys(payload.error.fields)).toEqual(['email', 'password']);
  });
});

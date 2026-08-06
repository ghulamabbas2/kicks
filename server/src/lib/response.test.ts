import type { Response } from 'express';
import { describe, expect, it, jest } from '@jest/globals';

import { sendError, sendSuccess } from './response.js';

// Minimal Express Response double: status() and json() both chainable.
function mockRes() {
  const res = {
    status: jest.fn(() => res),
    json: jest.fn(() => res),
  };
  return res as unknown as Response & {
    status: jest.Mock;
    json: jest.Mock;
  };
}

describe('sendSuccess', () => {
  it('sets the status and wraps data in the success envelope', () => {
    const res = mockRes();
    sendSuccess(res, 201, { id: '1' });
    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith({ success: true, data: { id: '1' } });
  });
});

describe('sendError', () => {
  it('wraps a bare message in the failure envelope', () => {
    const res = mockRes();
    sendError(res, 401, 'Invalid email or password');
    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      error: { message: 'Invalid email or password' },
    });
  });

  it('includes fields when per-field errors are provided', () => {
    const res = mockRes();
    sendError(res, 400, 'Validation failed', { email: 'Enter a valid email' });
    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      error: { message: 'Validation failed', fields: { email: 'Enter a valid email' } },
    });
  });

  it('omits the fields key entirely when none are given', () => {
    const res = mockRes();
    sendError(res, 500, 'Something went wrong');
    const payload = res.json.mock.calls[0]?.[0] as { error: Record<string, unknown> };
    expect('fields' in payload.error).toBe(false);
  });
});

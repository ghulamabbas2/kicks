import jwt from 'jsonwebtoken';
import { describe, expect, it } from '@jest/globals';

import type { PublicUser } from '@kicks/shared';

import { env } from '../config/env.js';
import {
  authCookieOptions,
  clearAuthCookieOptions,
  signAuthToken,
  verifyAuthToken,
} from './auth-token.js';

const user: PublicUser = {
  id: 'user-123',
  name: 'Ada',
  email: 'ada@example.com',
  role: 'customer',
};

describe('signAuthToken / verifyAuthToken', () => {
  it('round-trips the user id (sub) and role', () => {
    const token = signAuthToken(user);
    const claims = verifyAuthToken(token);
    expect(claims.sub).toBe('user-123');
    expect(claims.role).toBe('customer');
  });

  it('preserves the admin role', () => {
    const token = signAuthToken({ ...user, role: 'admin' });
    expect(verifyAuthToken(token).role).toBe('admin');
  });

  it('rejects a token signed with the wrong secret', () => {
    const forged = jwt.sign({ sub: 'x', role: 'admin' }, 'a-different-secret');
    expect(() => verifyAuthToken(forged)).toThrow();
  });

  it('rejects a garbage token', () => {
    expect(() => verifyAuthToken('not.a.jwt')).toThrow();
  });

  it('rejects a token whose payload is missing the role claim', () => {
    const malformed = jwt.sign({ sub: 'x' }, env.jwtSecret);
    expect(() => verifyAuthToken(malformed)).toThrow('Malformed auth token payload');
  });
});

describe('authCookieOptions', () => {
  it('is httpOnly, lax, rooted at /, and not secure outside production', () => {
    const options = authCookieOptions(signAuthToken(user));
    expect(options.httpOnly).toBe(true);
    expect(options.sameSite).toBe('lax');
    expect(options.path).toBe('/');
    expect(options.secure).toBe(false);
  });

  it('derives a positive maxAge from the token expiry', () => {
    const options = authCookieOptions(signAuthToken(user));
    expect(typeof options.maxAge).toBe('number');
    expect(options.maxAge).toBeGreaterThan(0);
  });

  it('omits maxAge for a token with no expiry', () => {
    const noExpiry = jwt.sign({ sub: user.id, role: user.role }, env.jwtSecret);
    expect(authCookieOptions(noExpiry).maxAge).toBeUndefined();
  });
});

describe('clearAuthCookieOptions', () => {
  it('matches the set flags but carries no maxAge', () => {
    const options = clearAuthCookieOptions();
    expect(options.httpOnly).toBe(true);
    expect(options.sameSite).toBe('lax');
    expect(options.path).toBe('/');
    expect(options.maxAge).toBeUndefined();
  });
});

// JWT signing/verification and the httpOnly cookie the token rides in.
// The client never reads the token; it is set and cleared by the server only.
import jwt, { type SignOptions } from 'jsonwebtoken';
import type { CookieOptions } from 'express';

import { type PublicUser, type UserRole } from '@kicks/shared';

import { env } from '../config/env.js';

/** Claims we sign into the token. `sub` is the user id. */
interface AuthTokenPayload {
  sub: string;
  role: UserRole;
}

export function signAuthToken(user: PublicUser): string {
  const payload: AuthTokenPayload = { sub: user.id, role: user.role };
  const options: SignOptions = {
    // env value is a jsonwebtoken timespan string (e.g. "7d") or seconds.
    expiresIn: env.jwtExpiresIn as SignOptions['expiresIn'],
  };
  return jwt.sign(payload, env.jwtSecret, options);
}

/** Verifies signature + expiry and returns the claims. Throws on any failure. */
export function verifyAuthToken(token: string): AuthTokenPayload {
  const decoded = jwt.verify(token, env.jwtSecret);
  if (
    typeof decoded !== 'object' ||
    decoded === null ||
    typeof decoded.sub !== 'string' ||
    typeof (decoded as { role?: unknown }).role !== 'string'
  ) {
    throw new Error('Malformed auth token payload');
  }
  return { sub: decoded.sub, role: (decoded as AuthTokenPayload).role };
}

/** Shared cookie flags. `secure` only in production so http localhost works in dev. */
function baseCookieOptions(): CookieOptions {
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.isProduction,
    path: '/',
  };
}

/** Options for setting the auth cookie, with maxAge taken from the token's expiry. */
export function authCookieOptions(token: string): CookieOptions {
  const decoded = jwt.decode(token);
  const options = baseCookieOptions();
  if (decoded && typeof decoded === 'object' && typeof decoded.exp === 'number') {
    options.maxAge = Math.max(0, decoded.exp * 1000 - Date.now());
  }
  return options;
}

/** Options for clearing the auth cookie — must match the flags used to set it. */
export function clearAuthCookieOptions(): CookieOptions {
  return baseCookieOptions();
}

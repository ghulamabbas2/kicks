// Gates customer routes: reads the JWT from the httpOnly cookie, verifies it,
// loads the user, and attaches it to req.user. Missing/invalid → 401.
import type { NextFunction, Request, Response } from 'express';

import { env } from '../config/env.js';
import { verifyAuthToken } from '../lib/auth-token.js';
import { sendError } from '../lib/response.js';
import { findPublicUserById } from '../services/auth-service.js';

export async function requireAuth(req: Request, res: Response, next: NextFunction): Promise<void> {
  const token = req.cookies?.[env.authCookieName] as string | undefined;
  if (!token) {
    sendError(res, 401, 'Authentication required');
    return;
  }

  try {
    const { sub } = verifyAuthToken(token);
    const user = await findPublicUserById(sub);
    if (!user) {
      sendError(res, 401, 'Authentication required');
      return;
    }
    req.user = user;
    next();
  } catch {
    // Invalid signature, expired token, or malformed payload — all read as 401.
    sendError(res, 401, 'Authentication required');
  }
}

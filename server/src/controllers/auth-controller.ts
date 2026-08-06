// Thin auth controllers: parse (already validated) input, call the service, set
// or clear the auth cookie, and shape the response envelope.
import type { Request, Response } from 'express';

import { type LoginInput, type SignupInput } from '@kicks/shared';

import { env } from '../config/env.js';
import { authCookieOptions, clearAuthCookieOptions, signAuthToken } from '../lib/auth-token.js';
import { sendError, sendSuccess } from '../lib/response.js';
import { login, signup } from '../services/auth-service.js';

export async function signupController(req: Request, res: Response): Promise<void> {
  const input = req.body as SignupInput;
  const user = await signup(input);
  const token = signAuthToken(user);
  res.cookie(env.authCookieName, token, authCookieOptions(token));
  sendSuccess(res, 201, { user });
}

export async function loginController(req: Request, res: Response): Promise<void> {
  const input = req.body as LoginInput;
  const user = await login(input);
  const token = signAuthToken(user);
  res.cookie(env.authCookieName, token, authCookieOptions(token));
  sendSuccess(res, 200, { user });
}

export async function logoutController(_req: Request, res: Response): Promise<void> {
  res.clearCookie(env.authCookieName, clearAuthCookieOptions());
  sendSuccess(res, 200, { ok: true });
}

export async function meController(req: Request, res: Response): Promise<void> {
  // require-auth guarantees req.user, but narrow defensively.
  if (!req.user) {
    sendError(res, 401, 'Authentication required');
    return;
  }
  sendSuccess(res, 200, { user: req.user });
}

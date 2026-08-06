// Auth endpoints under /api/auth. Signup/login are rate-limited to blunt
// brute-force and abuse (see docs/security.md); me/logout require a valid token.
import { Router } from 'express';
import rateLimit from 'express-rate-limit';

import { LoginSchema, SignupSchema } from '@kicks/shared';

import {
  loginController,
  logoutController,
  meController,
  signupController,
} from '../controllers/auth-controller.js';
import { asyncHandler } from '../lib/async-handler.js';
import { requireAuth } from '../middleware/require-auth.js';
import { validate } from '../middleware/validate.js';

// Cap credential attempts per IP over a 15-minute window.
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
});

export const authRouter = Router();

authRouter.post('/signup', authLimiter, validate(SignupSchema), asyncHandler(signupController));
authRouter.post('/login', authLimiter, validate(LoginSchema), asyncHandler(loginController));
authRouter.post('/logout', requireAuth, asyncHandler(logoutController));
authRouter.get('/me', requireAuth, asyncHandler(meController));

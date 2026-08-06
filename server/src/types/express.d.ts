// Augment Express's Request with the authenticated user attached by require-auth.
import type { PublicUser } from '@kicks/shared';

declare global {
  namespace Express {
    interface Request {
      user?: PublicUser;
    }
  }
}

export {};

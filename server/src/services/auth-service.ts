// Auth business logic: create accounts and verify credentials. Controllers stay
// thin and delegate here (see docs/architecture.md).
import bcrypt from 'bcrypt';

import { type LoginInput, type PublicUser, type SignupInput } from '@kicks/shared';

import { HttpError } from '../lib/http-error.js';
import { User } from '../models/user.js';

const SALT_ROUNDS = 12;

/** Creates a new customer account. Rejects a duplicate email with 409. */
export async function signup(input: SignupInput): Promise<PublicUser> {
  const existing = await User.findOne({ email: input.email }).lean();
  if (existing) {
    throw new HttpError(409, 'An account with that email already exists');
  }

  const passwordHash = await bcrypt.hash(input.password, SALT_ROUNDS);
  // `role` is intentionally not taken from input — it defaults to `customer`.
  const user = await User.create({
    name: input.name,
    email: input.email,
    passwordHash,
  });

  return user.toPublic();
}

/** Verifies email + password. Returns the user or throws 401 on any mismatch. */
export async function login(input: LoginInput): Promise<PublicUser> {
  const user = await User.findOne({ email: input.email });
  // Compare against a hash even when the user is missing to keep timing uniform.
  const hash = user?.passwordHash ?? '$2b$12$invalidinvalidinvalidinvalidinvalidinvalidinvalidinv';
  const passwordMatches = await bcrypt.compare(input.password, hash);

  if (!user || !passwordMatches) {
    throw new HttpError(401, 'Invalid email or password');
  }

  return user.toPublic();
}

/** Loads the public view of a user by id, or null if not found. */
export async function findPublicUserById(id: string): Promise<PublicUser | null> {
  const user = await User.findById(id);
  return user ? user.toPublic() : null;
}

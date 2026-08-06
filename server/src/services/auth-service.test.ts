import bcrypt from 'bcrypt';
import { beforeAll, beforeEach, describe, expect, it, jest } from '@jest/globals';

import type { PublicUser } from '@kicks/shared';

import { HttpError } from '../lib/http-error.js';

// The User model talks to MongoDB, so mock it out — these are unit tests, not
// integration tests. bcrypt stays real so hashing/verification is exercised.
const findOne = jest.fn();
const create = jest.fn();
const findById = jest.fn();

jest.unstable_mockModule('../models/user.js', () => ({
  User: { findOne, create, findById },
}));

const { signup, login, findPublicUserById } = await import('./auth-service.js');

const publicUser: PublicUser = {
  id: 'user-1',
  name: 'Ada',
  email: 'ada@example.com',
  role: 'customer',
};

let passwordHash: string;

beforeAll(async () => {
  passwordHash = await bcrypt.hash('secret12', 12);
});

beforeEach(() => {
  findOne.mockReset();
  create.mockReset();
  findById.mockReset();
});

/** Runs `fn` and returns the error it throws (fails if it doesn't throw). */
async function captureError(fn: () => Promise<unknown>): Promise<unknown> {
  try {
    await fn();
  } catch (err) {
    return err;
  }
  throw new Error('Expected the call to reject, but it resolved');
}

describe('signup', () => {
  const input = { name: 'Ada', email: 'ada@example.com', password: 'secret12' };

  it('creates the account and returns its public view', async () => {
    findOne.mockReturnValue({ lean: () => Promise.resolve(null) });
    create.mockResolvedValue({ toPublic: () => publicUser });

    const result = await signup(input);

    expect(result).toEqual(publicUser);
    expect(findOne).toHaveBeenCalledWith({ email: 'ada@example.com' });
  });

  it('stores a bcrypt hash of the password, never the plaintext', async () => {
    findOne.mockReturnValue({ lean: () => Promise.resolve(null) });
    create.mockResolvedValue({ toPublic: () => publicUser });

    await signup(input);

    const created = create.mock.calls[0]?.[0] as { passwordHash: string };
    expect(created.passwordHash).not.toBe('secret12');
    await expect(bcrypt.compare('secret12', created.passwordHash)).resolves.toBe(true);
  });

  it('does not forward a role from the input to the model', async () => {
    findOne.mockReturnValue({ lean: () => Promise.resolve(null) });
    create.mockResolvedValue({ toPublic: () => publicUser });

    await signup({ ...input, role: 'admin' } as never);

    const created = create.mock.calls[0]?.[0] as Record<string, unknown>;
    expect('role' in created).toBe(false);
  });

  it('rejects a duplicate email with a 409 and never creates', async () => {
    findOne.mockReturnValue({ lean: () => Promise.resolve({ _id: 'existing' }) });

    const err = await captureError(() => signup(input));

    expect(err).toBeInstanceOf(HttpError);
    expect((err as HttpError).status).toBe(409);
    expect(create).not.toHaveBeenCalled();
  });
});

describe('login', () => {
  it('returns the public user when the password matches', async () => {
    findOne.mockResolvedValue({ passwordHash, toPublic: () => publicUser });

    const result = await login({ email: 'ada@example.com', password: 'secret12' });

    expect(result).toEqual(publicUser);
  });

  it('rejects a wrong password with a 401', async () => {
    findOne.mockResolvedValue({ passwordHash, toPublic: () => publicUser });

    const err = await captureError(() =>
      login({ email: 'ada@example.com', password: 'wrong-password' }),
    );

    expect(err).toBeInstanceOf(HttpError);
    expect((err as HttpError).status).toBe(401);
  });

  it('rejects an unknown email with a 401', async () => {
    findOne.mockResolvedValue(null);

    const err = await captureError(() =>
      login({ email: 'ghost@example.com', password: 'secret12' }),
    );

    expect(err).toBeInstanceOf(HttpError);
    expect((err as HttpError).status).toBe(401);
  });

  it('uses the same "Invalid email or password" message whether the user is missing or the password is wrong', async () => {
    findOne.mockResolvedValue(null);
    const missing = await captureError(() =>
      login({ email: 'ghost@example.com', password: 'secret12' }),
    );

    findOne.mockResolvedValue({ passwordHash, toPublic: () => publicUser });
    const wrong = await captureError(() =>
      login({ email: 'ada@example.com', password: 'wrong-password' }),
    );

    expect((missing as HttpError).message).toBe('Invalid email or password');
    expect((wrong as HttpError).message).toBe('Invalid email or password');
  });
});

describe('findPublicUserById', () => {
  it('returns the public view when the user exists', async () => {
    findById.mockResolvedValue({ toPublic: () => publicUser });
    await expect(findPublicUserById('user-1')).resolves.toEqual(publicUser);
  });

  it('returns null when the user does not exist', async () => {
    findById.mockResolvedValue(null);
    await expect(findPublicUserById('missing')).resolves.toBeNull();
  });
});

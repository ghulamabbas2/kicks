// QA Scenario 5 — Duplicate email.
// Signup with an already-registered email → 409 { success: false, error.message };
// the existing account is unchanged.
import { expect, test } from '@playwright/test';

import { PASSWORD, uniqueEmail } from './helpers';

test('a second signup with the same email is rejected with 409 and leaves the account intact', async ({
  request,
}) => {
  const email = uniqueEmail('dup');

  // First signup succeeds.
  const first = await request.post('/api/auth/signup', {
    data: { name: 'First Owner', email, password: PASSWORD },
  });
  expect(first.status()).toBe(201);

  // Second signup with the same email is a conflict.
  const second = await request.post('/api/auth/signup', {
    data: { name: 'Impersonator', email, password: 'different-pass-9' },
  });
  expect(second.status()).toBe(409);
  const body = await second.json();
  expect(body.success).toBe(false);
  expect(typeof body.error.message).toBe('string');
  expect(body.error.message.length).toBeGreaterThan(0);

  // Existing account is unchanged: the original password still logs in.
  const login = await request.post('/api/auth/login', {
    data: { email, password: PASSWORD },
  });
  expect(login.status()).toBe(200);
  const loginBody = await login.json();
  expect(loginBody.data.user.name).toBe('First Owner');
});

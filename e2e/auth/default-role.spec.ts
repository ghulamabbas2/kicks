// QA Scenario 6 — Default role.
// A new user is persisted with role "customer"; the role is never taken from the
// request body (a role sent by the client is ignored).
import { expect, test } from '@playwright/test';

import { PASSWORD, uniqueEmail } from './helpers';

test('a new account defaults to role "customer" even when the body tries to set admin', async ({
  request,
}) => {
  const email = uniqueEmail('role');

  // Attempt to smuggle an elevated role through the signup body.
  const res = await request.post('/api/auth/signup', {
    data: { name: 'Sneaky Signup', email, password: PASSWORD, role: 'admin' },
  });
  expect(res.status()).toBe(201);
  const body = await res.json();
  expect(body.data.user.role).toBe('customer');

  // Confirm the persisted role via the authenticated session (cookie from signup).
  const me = await request.get('/api/auth/me');
  expect(me.status()).toBe(200);
  const meBody = await me.json();
  expect(meBody.data.user.role).toBe('customer');
});

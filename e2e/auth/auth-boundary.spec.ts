// QA Scenario 3 — Auth boundary.
// GET /api/auth/me with no cookie or an invalid cookie → 401 { success: false };
// no user data is leaked.
import { expect, test } from '@playwright/test';

test('GET /api/auth/me with no cookie returns 401 and leaks no user data', async ({ request }) => {
  const res = await request.get('/api/auth/me');
  expect(res.status()).toBe(401);
  const body = await res.json();
  expect(body.success).toBe(false);
  expect(body).not.toHaveProperty('data');
});

test('GET /api/auth/me with an invalid cookie returns 401', async ({ request }) => {
  const res = await request.get('/api/auth/me', {
    headers: { Cookie: 'token=not-a-real-token' },
  });
  expect(res.status()).toBe(401);
  const body = await res.json();
  expect(body.success).toBe(false);
  expect(body).not.toHaveProperty('data');
});

// QA Scenario 1 — Happy path (signup).
// Valid name/email/password → 201, PublicUser in body (no hash), httpOnly cookie
// set; header shows the account menu; refresh keeps the session via /api/auth/me.
import { expect, test } from '@playwright/test';

import { PASSWORD, uniqueEmail } from './helpers';

test('signup via the UI signs in, shows the account menu, and survives a refresh', async ({
  page,
}) => {
  const name = 'Ada Lovelace';
  const email = uniqueEmail('signup');

  await page.goto('/signup');
  await page.locator('#name').fill(name);
  await page.locator('#email').fill(email);
  await page.locator('#password').fill(PASSWORD);
  await page.getByRole('button', { name: 'Create account' }).click();

  // Redirected home and signed in — the account menu (not "Log in") is shown.
  await expect(page).toHaveURL('/');
  const accountMenu = page.getByRole('button', { name: `Account menu for ${name}` });
  await expect(accountMenu).toBeVisible();
  await expect(page.getByRole('link', { name: 'Log in' })).toHaveCount(0);

  // Refresh keeps the session (rehydrated from the httpOnly cookie via /api/auth/me).
  await page.reload();
  await expect(page.getByRole('button', { name: `Account menu for ${name}` })).toBeVisible();
});

test('signup API returns 201 with a PublicUser (no password hash) and an httpOnly cookie', async ({
  request,
}) => {
  const email = uniqueEmail('signup-api');
  const res = await request.post('/api/auth/signup', {
    data: { name: 'Grace Hopper', email, password: PASSWORD },
  });

  expect(res.status()).toBe(201);
  const body = await res.json();
  expect(body.success).toBe(true);
  expect(body.data.user).toMatchObject({ name: 'Grace Hopper', email, role: 'customer' });
  // No secret material leaks in the body.
  const serialized = JSON.stringify(body);
  expect(serialized).not.toContain('password');
  expect(serialized).not.toContain('hash');

  // httpOnly auth cookie is set.
  const setCookie = res.headers()['set-cookie'] ?? '';
  expect(setCookie.toLowerCase()).toContain('httponly');
  expect(setCookie.toLowerCase()).toContain('samesite=lax');
});

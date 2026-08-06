// QA Scenario 2 — Happy path (login + logout).
// Correct email/password → 200 + cookie; Logout clears the cookie, /api/auth/me
// → 401, and the header returns to "Log in".
import { expect, test } from '@playwright/test';

import { PASSWORD, uniqueEmail } from './helpers';

test('login signs in, then logout clears the session and the header returns to "Log in"', async ({
  page,
  request,
}) => {
  const name = 'Alan Turing';
  const email = uniqueEmail('login');

  // Seed the account through the API (isolated from the page's cookie jar).
  const seed = await request.post('/api/auth/signup', {
    data: { name, email, password: PASSWORD },
  });
  expect(seed.status()).toBe(201);

  // Log in through the UI.
  await page.goto('/login');
  await page.locator('#email').fill(email);
  await page.locator('#password').fill(PASSWORD);
  await page.getByRole('button', { name: 'Sign in' }).click();

  await expect(page).toHaveURL('/');
  await expect(page.getByRole('button', { name: `Account menu for ${name}` })).toBeVisible();

  // Log out via the account dropdown.
  await page.getByRole('button', { name: `Account menu for ${name}` }).click();
  await page.getByRole('menuitem', { name: /Log out/ }).click();

  // Header returns to the logged-out state.
  await expect(page.getByRole('link', { name: 'Log in' })).toBeVisible();
  await expect(page.getByRole('button', { name: `Account menu for ${name}` })).toHaveCount(0);

  // The session is gone: /api/auth/me (page cookie jar) now 401s.
  const me = await page.request.get('/api/auth/me');
  expect(me.status()).toBe(401);
});

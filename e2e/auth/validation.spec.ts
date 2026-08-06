// QA Scenario 4 — Validation.
// Signup with a bad email / short password → 400 with per-field errors; the client
// renders them inline and fires no request until the form is valid.
import { expect, test } from '@playwright/test';

import { PASSWORD, uniqueEmail } from './helpers';

test('client renders inline field errors and sends no request for an invalid form', async ({
  page,
}) => {
  const signupRequests: string[] = [];
  page.on('request', (req) => {
    if (req.method() === 'POST' && req.url().includes('/api/auth/signup')) {
      signupRequests.push(req.url());
    }
  });

  await page.goto('/signup');
  await page.locator('#name').fill('Katherine Johnson');
  await page.locator('#email').fill('not-an-email');
  await page.locator('#password').fill('123');
  await page.getByRole('button', { name: 'Create account' }).click();

  // Inline, per-field errors appear...
  await expect(page.locator('#email-error')).toBeVisible();
  await expect(page.locator('#password-error')).toBeVisible();
  // ...and the invalid submit never hit the API.
  await expect(page).toHaveURL('/signup');
  expect(signupRequests).toHaveLength(0);
});

test('signup API rejects invalid input with 400 and per-field errors', async ({ request }) => {
  const res = await request.post('/api/auth/signup', {
    data: { name: 'X', email: 'not-an-email', password: '123' },
  });

  expect(res.status()).toBe(400);
  const body = await res.json();
  expect(body.success).toBe(false);
  expect(body.error.fields).toHaveProperty('email');
  expect(body.error.fields).toHaveProperty('password');
});

test('a valid form does submit and is accepted', async ({ request }) => {
  // Guards against the previous test passing simply because signup is broken.
  const res = await request.post('/api/auth/signup', {
    data: { name: 'Valid User', email: uniqueEmail('valid'), password: PASSWORD },
  });
  expect(res.status()).toBe(201);
});

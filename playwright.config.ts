// Playwright E2E configuration (see docs/testing.md).
//
// The suite boots the real app — Express API on :4000 and the Vite client on
// :5173 — and drives it through the browser. Per docs/testing.md, E2E runs
// against a SEPARATE test database, never dev or prod: the API webServer is
// pinned to `kicks_test` via MONGODB_URI below.
//
// reuseExistingServer is deliberately `false` for the API: Playwright always
// starts its own server on the test DB. If a dev server is already holding
// :4000 (which would be the dev `kicks` DB), the run fails loudly on a port
// clash instead of silently exercising dev data.
import { defineConfig, devices } from '@playwright/test';

const CLIENT_URL = 'http://localhost:5173';
const API_PORT = 4000;

// Separate test database — MUST NOT be the dev/prod `kicks` DB.
const TEST_MONGODB_URI = process.env.TEST_MONGODB_URI ?? 'mongodb://localhost:27017/kicks_test';

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['list']] : [['list']],
  use: {
    baseURL: CLIENT_URL,
    trace: 'on-first-retry',
    // Headless by default. Run `--headed` to watch; set PW_SLOWMO=<ms> to slow
    // each action down so the browser is followable (0 = no delay, the default).
    launchOptions: { slowMo: Number(process.env.PW_SLOWMO ?? 0) },
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: [
    {
      name: 'API',
      command: 'npm run dev:server',
      url: `http://localhost:${API_PORT}/api/health`,
      timeout: 120 * 1000,
      reuseExistingServer: false,
      stdout: 'pipe',
      stderr: 'pipe',
      env: {
        NODE_ENV: 'test',
        PORT: String(API_PORT),
        MONGODB_URI: TEST_MONGODB_URI,
        JWT_SECRET: process.env.JWT_SECRET ?? 'e2e-test-secret-not-for-production',
        CLIENT_ORIGIN: CLIENT_URL,
      },
    },
    {
      name: 'Client',
      command: 'npm run dev:client',
      url: CLIENT_URL,
      timeout: 120 * 1000,
      reuseExistingServer: false,
    },
  ],
});

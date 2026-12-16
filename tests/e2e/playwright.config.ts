import { defineConfig, devices } from '@playwright/test';
import 'dotenv/config';

const baseURL = process.env.QA_BASE_URL;
if (!baseURL) {
  throw new Error('QA_BASE_URL is required. Copy .env.example to .env and fill it in.');
}
const isCI = !!process.env.CI;

export default defineConfig({
  testDir: './specs',
  fullyParallel: true,
  forbidOnly: isCI,
  // Local dev stacks can return transient 5xx under Playwright's request
  // patterns. Retry locally too to match CI behaviour.
  retries: 2,
  // Local stacks often can't handle parallel browser sessions. Run serially
  // locally; let CI parallelise against a beefier target.
  workers: isCI ? 4 : 1,
  timeout: 30_000,
  expect: { timeout: 10_000 },
  reporter: isCI
    ? [['html', { open: 'never' }], ['junit', { outputFile: 'test-results/junit.xml' }], ['list']]
    : [['html', { open: 'on-failure' }], ['list']],
  use: {
    baseURL,
    trace: 'on-first-retry',
    video: 'retain-on-failure',
    screenshot: 'only-on-failure',
    actionTimeout: 10_000,
    navigationTimeout: 30_000,
    // The Schema.Map.TestSite dev cert is self-signed — opt in locally only.
    ignoreHTTPSErrors: process.env.QA_IGNORE_HTTPS === '1',
    // If the target is behind HTTP Basic, set QA_STAGE_HTTP_USER and
    // QA_STAGE_HTTP_PASS in .env. Otherwise this becomes a no-op.
    httpCredentials:
      process.env.QA_STAGE_HTTP_USER && process.env.QA_STAGE_HTTP_PASS
        ? {
            username: process.env.QA_STAGE_HTTP_USER,
            password: process.env.QA_STAGE_HTTP_PASS,
          }
        : undefined,
  },
  projects: [
    {
      name: 'smoke',
      testMatch: /specs\/smoke\/.*\.spec\.ts$/,
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'behaviour',
      testMatch: /specs\/behaviour\/.*\.spec\.ts$/,
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'regression',
      testMatch: /specs\/regression\/.*\.spec\.ts$/,
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'critical',
      testMatch: /specs\/critical\/.*\.spec\.ts$/,
      use: { ...devices['Desktop Chrome'] },
    },
  ],
});

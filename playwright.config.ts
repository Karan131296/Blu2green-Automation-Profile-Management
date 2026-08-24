import path from 'node:path';

import { defineConfig, devices } from '@playwright/test';
import dotenv from 'dotenv';

// Real environment variables win; `.env` only fills the gaps (CI sets them directly).
dotenv.config({ path: path.resolve(__dirname, '.env') });

const isCI = Boolean(process.env.CI);

/** Must stay in step with AUTH_STATE_FILE in tests/helpers/env.ts. */
const AUTH_STATE_FILE = 'playwright/.auth/session.json';

export default defineConfig({
  testDir: './tests',
  outputDir: './test-results',

  /* The suite is serial by design; parallelism would happen across files, not within. */
  fullyParallel: false,
  forbidOnly: isCI,
  retries: isCI ? 2 : 0,

  /*
   * Pinned to one worker: every test drives the SAME profile record on a shared
   * demo account, so a second worker would corrupt the first worker's grid.
   */
  workers: 1,

  reporter: isCI
    ? [['github'], ['list'], ['html', { open: 'never' }]]
    : [['list'], ['html', { open: 'on-failure' }]],

  /*
   * 180s per test exceeds the 30-60s a healthy suite should need. It is a
   * conscious exception: this is a remote Angular SPA where a single row-menu
   * interaction carries a 30s retry budget and the rich-text description is
   * typed keystroke by keystroke. Do not raise it further — read the trace instead.
   */
  timeout: 180_000,
  expect: { timeout: 15_000 },

  use: {
    baseURL: process.env.B2G_BASE_URL ?? 'https://demo.blu2green.earth',
    actionTimeout: 30_000,
    navigationTimeout: 60_000,
    trace: isCI ? 'on-first-retry' : 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: isCI ? 'retain-on-failure' : 'off',
    locale: 'en-US',
    timezoneId: 'Asia/Muscat',
  },

  projects: [
    {
      name: 'setup',
      testMatch: /auth\.setup\.ts/,
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'chromium',
      testMatch: '**/*.spec.ts',
      use: {
        ...devices['Desktop Chrome'],
        storageState: AUTH_STATE_FILE,
      },
      dependencies: ['setup'],
    },
  ],
});

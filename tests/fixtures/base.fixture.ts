import { test as base, expect, type Page } from '@playwright/test';

import { APP_BASE_URL, AUTH_STATE_FILE } from '../helpers/env';
import { CompanyInformationPage } from '../page-objects/company-information.page';
import { LoginPage } from '../page-objects/login.page';
import { ProfileManagementLandingPage } from '../page-objects/profile-management-landing.page';

type TestFixtures = {
  /** Fresh, unauthenticated page object — used by `auth.setup.ts`. */
  loginPage: LoginPage;
};

type WorkerFixtures = {
  /**
   * One authenticated page shared by the whole serial suite.
   *
   * TRADE-OFF: the add -> edit -> delete chain operates on a single server-side
   * record, so these tests are ordered and not isolated. A failure in "add"
   * fails the rest, and a single test cannot be run on its own. We accept this
   * because the application exposes no API to seed a division.
   *
   * The context is built explicitly because `browser.newContext()` does NOT
   * inherit `use` from playwright.config.ts — without these options the shared
   * page would be unauthenticated and every test would fail.
   */
  profileSession: Page;
  profileManagementLandingPage: ProfileManagementLandingPage;
  companyInformationPage: CompanyInformationPage;
};

export const test = base.extend<TestFixtures, WorkerFixtures>({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },

  profileSession: [
    async ({ browser }, use) => {
      // Tracing, video and screenshots are driven by `use` in the config — the
      // runner instruments contexts opened through this fixture too, so starting
      // a tracer here would throw "Tracing has been already started".
      const context = await browser.newContext({
        baseURL: APP_BASE_URL,
        storageState: AUTH_STATE_FILE,
        viewport: { width: 1440, height: 900 },
      });

      const page = await context.newPage();
      await use(page);

      await context.close();
    },
    { scope: 'worker' },
  ],

  profileManagementLandingPage: [
    async ({ profileSession }, use) => {
      await use(new ProfileManagementLandingPage(profileSession));
    },
    { scope: 'worker' },
  ],

  companyInformationPage: [
    async ({ profileSession }, use) => {
      await use(new CompanyInformationPage(profileSession));
    },
    { scope: 'worker' },
  ],
});

export { expect };

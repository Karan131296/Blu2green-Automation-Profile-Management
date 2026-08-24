import { test as setup } from '../fixtures/base.fixture';
import { AUTH_STATE_FILE, testCredentials } from '../helpers/env';

/**
 * Signs in once per run and saves the browser session, so specs start
 * authenticated instead of paying the ~5s PIN login each time.
 */
setup('authenticate as the profile-management user', async ({ page, loginPage }) => {
  await loginPage.goto();
  await loginPage.signIn(testCredentials());

  // Assert before saving: storing state mid-navigation yields an empty file.
  await loginPage.expectSignedIn();

  await page.context().storageState({ path: AUTH_STATE_FILE });
});

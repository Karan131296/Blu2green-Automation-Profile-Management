import { type Locator, type Page } from '@playwright/test';

/** `/app/profilemanagement/pmlandingpage` — the gateway into the profile wizard. */
export class ProfileManagementLandingPage {
  readonly page: Page;
  readonly startFillingNowButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.startFillingNowButton = page.getByRole('button', { name: 'Start Filling Now' });
  }

  async goto(): Promise<void> {
    await this.page.goto('/app/profilemanagement/pmlandingpage');
  }

  /**
   * Enters the tabbed profile wizard.
   *
   * Returns `void` rather than a new page object: the page objects are supplied
   * by fixtures, so handing back another instance would create a second,
   * competing object for the same page.
   */
  async openProfileWizard(): Promise<void> {
    await this.startFillingNowButton.click();
    await this.page.waitForURL('**/pmtabsection');
  }
}

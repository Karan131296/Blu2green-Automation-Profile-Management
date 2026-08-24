import { expect, type Locator, type Page } from '@playwright/test';

export interface SignInCredentials {
  readonly email: string;
  readonly pin: string;
}

/** blu2green sign-in: an email / supplier-code field plus a six-box PIN. */
export class LoginPage {
  readonly page: Page;
  readonly emailInput: Locator;
  readonly pinInputs: Locator;
  readonly signInButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.emailInput = page.locator('input[formcontrolname="emailOrSupplierCode"]');
    this.pinInputs = page.locator('[id^="pinInput"]');
    this.signInButton = page.getByRole('button', { name: 'Sign in' });
  }

  async goto(): Promise<void> {
    await this.page.goto('/app/');
  }

  async signIn(credentials: SignInCredentials): Promise<void> {
    await this.emailInput.fill(credentials.email);
    await this.enterPin(credentials.pin);
    await this.signInButton.click();
    await this.page.waitForURL('**/dashboard/**');
  }

  /**
   * Each PIN box auto-advances on a real keypress, so a plain `fill()` is
   * silently dropped. Focus the box, then type its single digit.
   */
  private async enterPin(pin: string): Promise<void> {
    for (const [index, digit] of [...pin].entries()) {
      const box = this.pinInputs.nth(index);
      await box.click();
      await box.pressSequentially(digit);
    }
  }

  async expectSignedIn(): Promise<void> {
    await expect(this.page).toHaveURL(/\/dashboard\//);
  }
}

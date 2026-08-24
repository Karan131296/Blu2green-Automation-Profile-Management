import { type Locator, type Page } from '@playwright/test';

/**
 * The "Teddy" assistant opens itself a few seconds after page load, and its
 * panel sits above the CDK overlay container — swallowing clicks on the dialogs
 * and menus underneath. This is the single place that knows how to clear it.
 */
export class ChatWidgetComponent {
  readonly closeButton: Locator;

  constructor(page: Page) {
    // `.first()` keeps this strict-mode-safe if the widget ever renders twice.
    this.closeButton = page.locator('.chatbot-close').first();
  }

  /**
   * No-op when the widget is closed or not yet mounted, and never throws — the
   * widget can close itself between the visibility check and the click.
   */
  async dismissIfOpen(): Promise<void> {
    if (await this.closeButton.isVisible().catch(() => false)) {
      await this.closeButton.click({ timeout: 5_000 }).catch(() => undefined);
    }
  }
}

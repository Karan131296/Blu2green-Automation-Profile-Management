import { expect, type Locator } from '@playwright/test';

import { closeOverlay } from '../../helpers/overlays';
import { ChatWidgetComponent } from './chat-widget.component';

/**
 * A Material modal — either a success acknowledgement or a delete
 * confirmation. They differ only in which button dismisses them.
 */
export class DialogComponent {
  readonly container: Locator;
  readonly okButton: Locator;
  readonly cancelButton: Locator;

  private readonly chatWidget: ChatWidgetComponent;

  constructor(container: Locator, chatWidget: ChatWidgetComponent) {
    this.container = container;
    this.okButton = container.getByRole('button', { name: 'OK', exact: true });
    this.cancelButton = container.getByRole('button', { name: 'Cancel', exact: true });
    this.chatWidget = chatWidget;
  }

  async confirm(): Promise<void> {
    await this.dismissVia(this.okButton);
  }

  async cancel(): Promise<void> {
    await this.dismissVia(this.cancelButton);
  }

  private async dismissVia(button: Locator): Promise<void> {
    await closeOverlay(button, this.container, {
      beforeAttempt: () => this.chatWidget.dismissIfOpen(),
    });
  }

  async expectVisible(): Promise<void> {
    await expect(this.container).toBeVisible();
  }
}

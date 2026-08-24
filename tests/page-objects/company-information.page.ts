import { expect, type Locator, type Page } from '@playwright/test';

import { COMPANY_INFORMATION_TABS, type CompanyInformationTab } from './company-information-tabs';
import { ChatWidgetComponent } from './components/chat-widget.component';
import { DialogComponent } from './components/dialog.component';
import { DivisionFormComponent } from './components/division-form.component';
import { DivisionsGridComponent } from './components/divisions-grid.component';

export { COMPANY_INFORMATION_TABS, type CompanyInformationTab };

/** Green hexagon painted behind the tick once a top-level section is complete. */
const COMPLETED_HEXAGON_COLOUR = 'rgb(142, 198, 64)';

/**
 * The Company Information section of the profile wizard: its three inner tabs,
 * the save-and-next flow, the modals each save raises, and the completion badge
 * on the outer tab.
 */
export class CompanyInformationPage {
  readonly page: Page;

  readonly chatWidget: ChatWidgetComponent;
  readonly divisionForm: DivisionFormComponent;
  readonly divisionsGrid: DivisionsGridComponent;

  /** The outer section tab, not one of the three inner tabs. */
  readonly sectionTab: Locator;
  readonly basicInformationTab: Locator;
  readonly divisionsTab: Locator;
  readonly businessSourcesTab: Locator;

  readonly completionBadge: Locator;
  readonly completionTick: Locator;
  readonly completionHexagon: Locator;

  constructor(page: Page) {
    this.page = page;

    this.chatWidget = new ChatWidgetComponent(page);
    this.divisionForm = new DivisionFormComponent(page);
    this.divisionsGrid = new DivisionsGridComponent(page);

    // Anchored rather than exact: the accessible name carries a status suffix.
    this.sectionTab = page.getByRole('tab', { name: /^Company Information/ });
    this.basicInformationTab = this.tabNamed(COMPANY_INFORMATION_TABS.basicInformation);
    this.divisionsTab = this.tabNamed(COMPANY_INFORMATION_TABS.divisions);
    this.businessSourcesTab = this.tabNamed(COMPANY_INFORMATION_TABS.businessSources);

    this.completionBadge = this.sectionTab.locator('.tab-content');
    this.completionTick = this.sectionTab.locator('img.check-icon');
    this.completionHexagon = this.sectionTab.locator('.hexagon-inner');
  }

  private tabNamed(tab: CompanyInformationTab): Locator {
    return this.page.getByRole('tab', { name: tab });
  }

  panelFor(tab: CompanyInformationTab): Locator {
    return this.page.getByRole('tabpanel', { name: tab });
  }

  /** Confirms the wizard rendered, then clears the chat panel out of the way. */
  async waitUntilReady(): Promise<void> {
    await expect(this.basicInformationTab).toBeVisible();
    await this.chatWidget.dismissIfOpen();
  }

  /** Basic Information is read-only for this account — save straight through. */
  async completeBasicInformation(): Promise<void> {
    await this.saveAndNextFrom(COMPANY_INFORMATION_TABS.basicInformation);
    await this.expectTabSelected(COMPANY_INFORMATION_TABS.divisions);
  }

  async completeDivisions(): Promise<void> {
    await this.saveAndNextFrom(COMPANY_INFORMATION_TABS.divisions);
    await this.expectTabSelected(COMPANY_INFORMATION_TABS.businessSources);
  }

  /** Business Sources has nothing to fill — save straight through. */
  async completeBusinessSources(): Promise<void> {
    await this.saveAndNextFrom(COMPANY_INFORMATION_TABS.businessSources);
  }

  private async saveAndNextFrom(tab: CompanyInformationTab): Promise<void> {
    await this.chatWidget.dismissIfOpen();
    await this.panelFor(tab).getByRole('button', { name: 'Save & Next' }).click();
  }

  async expectTabSelected(tab: CompanyInformationTab): Promise<void> {
    await expect(this.tabNamed(tab)).toHaveAttribute('aria-selected', 'true');
  }

  /** The success or confirmation modal carrying `message`. */
  dialogWithMessage(message: string | RegExp): DialogComponent {
    return new DialogComponent(
      this.page.getByRole('dialog').filter({ hasText: message }),
      this.chatWidget,
    );
  }

  /** Waits for the success modal, dismisses it, and waits for it to detach. */
  async acknowledge(message: string | RegExp): Promise<void> {
    const dialog = this.dialogWithMessage(message);
    await dialog.expectVisible();
    await dialog.confirm();
  }

  /**
   * Every signal of the "section complete" visual state.
   *
   * All three locators read implementation detail (a class, an image src, a
   * computed colour) because the badge exposes no role or accessible name. They
   * are kept together here so a UI change is a one-file edit.
   */
  async expectSectionCompleted(): Promise<void> {
    await expect(this.completionBadge).toHaveClass(/completed-tab/);
    await expect(this.completionTick).toBeVisible();
    await expect(this.completionTick).toHaveAttribute('src', /tick\.png$/);
    await expect(this.completionHexagon).toHaveCSS('background-color', COMPLETED_HEXAGON_COLOUR);
  }
}

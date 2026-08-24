import { expect, type Locator, type Page } from '@playwright/test';

import { openOverlay } from '../../helpers/overlays';
import { COMPANY_INFORMATION_TABS } from '../company-information-tabs';
import { ChatWidgetComponent } from './chat-widget.component';

export interface DivisionInput {
  readonly name: string;
  readonly sector: string;
  readonly description: string;
}

/** The add / edit form at the top of the Divisions tab. */
export class DivisionFormComponent {
  readonly root: Locator;
  readonly nameInput: Locator;
  readonly sectorSelect: Locator;
  readonly sectorOptions: Locator;
  readonly descriptionEditor: Locator;
  readonly addButton: Locator;
  readonly updateButton: Locator;

  private readonly chatWidget: ChatWidgetComponent;

  constructor(page: Page) {
    this.root = page.getByRole('tabpanel', { name: COMPANY_INFORMATION_TABS.divisions });
    this.nameInput = this.root.getByRole('textbox', { name: 'Division Name' });
    this.sectorSelect = this.root.getByRole('combobox', { name: 'Division (Sector)' });
    this.descriptionEditor = this.root.getByRole('textbox', { name: /Editor editing area/ });
    this.addButton = this.root.getByRole('button', { name: 'Add', exact: true });
    this.updateButton = this.root.getByRole('button', { name: 'Update', exact: true });

    // mat-select renders its panel into the CDK overlay container, outside the form.
    this.sectorOptions = page.getByRole('listbox');

    this.chatWidget = new ChatWidgetComponent(page);
  }

  async addDivision(division: DivisionInput): Promise<void> {
    await this.nameInput.fill(division.name);
    await this.selectSector(division.sector);
    await this.enterDescription(division.description);
    await this.addButton.click();
  }

  async renameDivision(newName: string): Promise<void> {
    await this.nameInput.fill(newName);
    await this.updateButton.click();
  }

  /** Opens the mat-select panel, then picks the option out of the overlay listbox. */
  async selectSector(sector: string): Promise<void> {
    await openOverlay(this.sectorSelect, this.sectorOptions, {
      beforeAttempt: () => this.chatWidget.dismissIfOpen(),
    });

    await this.sectorOptions.getByRole('option', { name: sector, exact: true }).click();
    await expect(this.sectorOptions).toBeHidden();
  }

  /**
   * The description is a CKEditor contenteditable, so `fill()` never fires the
   * input events it listens for — focus it and type.
   *
   * NOTE: this APPENDS. Anyone adding an "edit the description" case must clear
   * the editor first.
   */
  async enterDescription(description: string): Promise<void> {
    await this.descriptionEditor.click();
    await this.descriptionEditor.pressSequentially(description);
  }

  /** The form switches to edit mode and prefills with the chosen division. */
  async expectLoadedFor(name: string): Promise<void> {
    await expect(this.nameInput).toHaveValue(name);
  }
}

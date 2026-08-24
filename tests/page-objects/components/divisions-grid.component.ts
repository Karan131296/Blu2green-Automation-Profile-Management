import { expect, type Locator, type Page } from '@playwright/test';

import { closeOverlay, openOverlay } from '../../helpers/overlays';
import { COMPANY_INFORMATION_TABS } from '../company-information-tabs';
import { ChatWidgetComponent } from './chat-widget.component';

type RowAction = 'Edit' | 'Delete';

/** The divisions table, including its per-row kebab menu. */
export class DivisionsGridComponent {
  readonly page: Page;
  readonly root: Locator;
  readonly table: Locator;
  readonly rows: Locator;
  readonly firstRow: Locator;
  readonly rowMenu: Locator;

  private readonly chatWidget: ChatWidgetComponent;

  constructor(page: Page) {
    this.page = page;
    this.root = page.getByRole('tabpanel', { name: COMPANY_INFORMATION_TABS.divisions });
    this.table = this.root.locator('table');

    // The grid is not paginated, so every division is a row in the table body.
    this.rows = this.table.locator('tbody tr');
    this.firstRow = this.rows.first();

    // The row kebab menu renders into the CDK overlay container.
    this.rowMenu = page.getByRole('menu');

    this.chatWidget = new ChatWidgetComponent(page);
  }

  /** Exact cell match, so "<name>" never also matches "<name>-EDITED". */
  rowFor(name: string): Locator {
    return this.rows.filter({ has: this.page.getByRole('cell', { name, exact: true }) });
  }

  async editDivision(name: string): Promise<void> {
    await this.chooseRowAction(name, 'Edit');
  }

  async deleteDivision(name: string): Promise<void> {
    await this.chooseRowAction(name, 'Delete');
  }

  /**
   * Opens that row's kebab menu and picks an action. Both steps retry, because
   * the CDK overlay routinely swallows the first click.
   */
  private async chooseRowAction(name: string, action: RowAction): Promise<void> {
    const row = this.rowFor(name);
    await expect(row).toBeVisible();
    await row.scrollIntoViewIfNeeded();

    // The Action column's kebab is the last button in the row.
    const kebab = row.getByRole('button').last();
    const dismissChat = () => this.chatWidget.dismissIfOpen();

    await openOverlay(kebab, this.rowMenu, { beforeAttempt: dismissChat });
    await closeOverlay(
      this.rowMenu.getByRole('menuitem', { name: action, exact: true }),
      this.rowMenu,
      { beforeAttempt: dismissChat },
    );
  }

  /**
   * New divisions land at the top of the grid. Position is asserted rather than
   * a row count, because the "No. of Divisions" label renders 0 and the grid
   * streams its rows in — both read stale.
   */
  async expectNewestDivisionToBe(name: string): Promise<void> {
    await expect(this.firstRow.getByRole('cell', { name, exact: true })).toBeVisible();
  }

  async expectDivisionListed(name: string): Promise<void> {
    await expect(this.rowFor(name)).toBeVisible();
  }

  async expectDivisionNotListed(name: string): Promise<void> {
    // Guard first: `toHaveCount(0)` also passes on a grid that never rendered.
    await expect(this.table).toBeVisible();
    await expect(this.rowFor(name)).toHaveCount(0);
  }
}

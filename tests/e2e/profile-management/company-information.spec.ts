import { divisionScenarios } from '../../data/division-scenarios';
import { test } from '../../fixtures/base.fixture';
import {
  DELETE_DIVISION_CONFIRMATION,
  divisionAddedMessage,
  divisionDeletedMessage,
  divisionUpdatedMessage,
} from '../../helpers/division-messages';
import { uniqueName } from '../../helpers/unique-name';

/**
 * Scenario: user is able to save Company Information in profile management.
 *
 * Serial by design (see `profileSession` in base.fixture.ts): each scenario's
 * add -> edit -> delete acts on ONE server-side division record through ONE
 * shared page, and the completion check has to run after them.
 */
test.describe.configure({ mode: 'serial' });

test.beforeAll(async ({ profileManagementLandingPage, companyInformationPage }) => {
  await profileManagementLandingPage.goto();
  await profileManagementLandingPage.openProfileWizard();
  await companyInformationPage.waitUntilReady();

  // Basic Information is read-only — saving through it opens the Divisions tab.
  await companyInformationPage.completeBasicInformation();
});

for (const scenario of divisionScenarios) {
  const divisionName = uniqueName(scenario.name);
  const editedDivisionName = `${divisionName}-EDITED`;

  test.describe(`Divisions - ${scenario.name}`, () => {
    test(`1. adds a "${scenario.sector}" division`, async ({ companyInformationPage }) => {
      const { divisionForm, divisionsGrid } = companyInformationPage;

      await divisionForm.addDivision({ ...scenario, name: divisionName });
      await companyInformationPage.acknowledge(divisionAddedMessage(divisionName));

      await divisionsGrid.expectNewestDivisionToBe(divisionName);
    });

    test(`2. edits the "${scenario.name}" division`, async ({ companyInformationPage }) => {
      const { divisionForm, divisionsGrid } = companyInformationPage;

      await divisionsGrid.editDivision(divisionName);
      await divisionForm.expectLoadedFor(divisionName);

      await divisionForm.renameDivision(editedDivisionName);
      await companyInformationPage.acknowledge(divisionUpdatedMessage(editedDivisionName));

      await divisionsGrid.expectDivisionListed(editedDivisionName);
      await divisionsGrid.expectDivisionNotListed(divisionName);
    });

    test(`3. deletes the "${scenario.name}" division`, async ({ companyInformationPage }) => {
      const { divisionsGrid } = companyInformationPage;

      await divisionsGrid.deleteDivision(editedDivisionName);

      const confirmation = companyInformationPage.dialogWithMessage(DELETE_DIVISION_CONFIRMATION);
      await confirmation.expectVisible();
      await confirmation.confirm();

      await companyInformationPage.acknowledge(divisionDeletedMessage(editedDivisionName));
      await divisionsGrid.expectDivisionNotListed(editedDivisionName);
    });
  });
}

test.describe('Section completion', () => {
  /**
   * KNOWN LIMITATION: this asserts persistent account state, not a transition.
   * The demo profile is long-lived, so once Company Information has ever been
   * completed the badge stays green and these assertions pass regardless of what
   * this run did. Proving the transition needs a profile-reset the app does not
   * expose. The save-and-next calls below are still exercised for real.
   */
  test('4. Company Information tab shows the completed green check', async ({
    companyInformationPage,
  }) => {
    await companyInformationPage.completeDivisions();
    await companyInformationPage.completeBusinessSources();

    await companyInformationPage.expectSectionCompleted();
  });
});

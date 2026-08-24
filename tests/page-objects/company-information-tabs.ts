/**
 * Inner tabs of the Company Information section, in wizard order.
 *
 * Kept in its own module because both the page object and the components it
 * composes need these names — importing them from the page object would create
 * a cycle.
 */
export const COMPANY_INFORMATION_TABS = {
  basicInformation: 'Basic Information',
  divisions: 'Divisions',
  businessSources: 'Business Sources',
} as const;

export type CompanyInformationTab =
  (typeof COMPANY_INFORMATION_TABS)[keyof typeof COMPANY_INFORMATION_TABS];

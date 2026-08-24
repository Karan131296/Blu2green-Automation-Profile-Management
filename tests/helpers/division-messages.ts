/**
 * Copy the application shows after each division operation.
 *
 * These are expected values owned by the tests, not test data — they stay in
 * TypeScript so a wording change is a compile-time concern, not a silent
 * mismatch inside a JSON blob.
 */

export const divisionAddedMessage = (name: string): string =>
  `${name} Division added successfully.`;

export const divisionUpdatedMessage = (name: string): string =>
  `${name} Division updated successfully.`;

export const divisionDeletedMessage = (name: string): string =>
  `${name} Division deleted successfully.`;

export const DELETE_DIVISION_CONFIRMATION = 'Are you sure you want to delete this division?';

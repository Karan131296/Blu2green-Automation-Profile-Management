import { randomUUID } from 'node:crypto';

/**
 * `AUTO-IT-DIV` -> `AUTO-IT-DIV-3f9a1c2b`.
 *
 * Pure, with no module-level state, so parallel workers cannot collide on it.
 */
export function uniqueName(prefix: string): string {
  return `${prefix}-${randomUUID().slice(0, 8)}`;
}

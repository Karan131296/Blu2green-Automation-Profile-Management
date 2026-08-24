import { expect, type Locator } from '@playwright/test';

const OVERLAY_TIMEOUT = 30_000;
const ATTEMPT_TIMEOUT = 5_000;

export interface OverlayRetryOptions {
  /** Runs before every attempt — used to clear whatever is covering the trigger. */
  readonly beforeAttempt?: () => Promise<void>;
  readonly timeout?: number;
  readonly attemptTimeout?: number;
}

/**
 * Angular CDK renders menus and mat-select panels into a detached overlay
 * container. The first click is routinely swallowed while the SPA is still
 * settling, so retry the trigger until the overlay is genuinely attached.
 *
 * The `toPass` here is retry control flow, not verification — the tests' real
 * assertions stay in the spec.
 */
export async function openOverlay(
  trigger: Locator,
  overlay: Locator,
  options: OverlayRetryOptions = {},
): Promise<void> {
  const { beforeAttempt, timeout = OVERLAY_TIMEOUT, attemptTimeout = ATTEMPT_TIMEOUT } = options;

  await expect(async () => {
    await beforeAttempt?.();

    if (!(await overlay.isVisible().catch(() => false))) {
      await trigger.click({ timeout: attemptTimeout });
    }

    await expect(overlay).toBeVisible({ timeout: attemptTimeout });
  }).toPass({ timeout });
}

/** Mirror of {@link openOverlay}: retry `trigger` until `overlay` has detached. */
export async function closeOverlay(
  trigger: Locator,
  overlay: Locator,
  options: OverlayRetryOptions = {},
): Promise<void> {
  const { beforeAttempt, timeout = OVERLAY_TIMEOUT, attemptTimeout = ATTEMPT_TIMEOUT } = options;

  await expect(async () => {
    await beforeAttempt?.();

    if (await overlay.isVisible().catch(() => false)) {
      await trigger.click({ timeout: attemptTimeout });
    }

    await expect(overlay).toBeHidden({ timeout: attemptTimeout });
  }).toPass({ timeout });
}

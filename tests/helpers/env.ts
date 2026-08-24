import path from 'node:path';

/** Absolute so it resolves identically no matter which directory the run starts from. */
export const AUTH_STATE_FILE = path.resolve(__dirname, '../../playwright/.auth/session.json');

export const APP_BASE_URL = process.env.B2G_BASE_URL ?? 'https://demo.blu2green.earth';

export interface TestCredentials {
  readonly email: string;
  readonly pin: string;
}

function requireEnv(name: string): string {
  const value = process.env[name]?.trim();

  if (!value) {
    throw new Error(
      `Missing required environment variable ${name}. ` +
        'Copy .env.example to .env and fill it in, or set it in CI secrets.',
    );
  }

  return value;
}

/** Deliberately has no fallback: credentials must never live in source. */
export function testCredentials(): TestCredentials {
  return { email: requireEnv('B2G_EMAIL'), pin: requireEnv('B2G_PIN') };
}

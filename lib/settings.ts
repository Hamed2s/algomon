import { db } from './db';

export async function getSettings(keys: string[]): Promise<Record<string, string>> {
  const { rows } = await db().query('select key, value from settings where key = any($1)', [keys]);
  return Object.fromEntries(rows.map((r) => [r.key, r.value]));
}

export async function setSetting(key: string, value: string): Promise<void> {
  await db().query(
    `insert into settings (key, value) values ($1, $2)
     on conflict (key) do update set value = excluded.value, updated_at = now()`, [key, value]);
}

export type AuthMethods = { email: boolean; mobile: boolean };

export async function authMethods(): Promise<AuthMethods> {
  const s = await getSettings(['auth_email_enabled', 'auth_mobile_enabled']);
  return { email: s.auth_email_enabled !== 'false', mobile: s.auth_mobile_enabled !== 'false' };
}

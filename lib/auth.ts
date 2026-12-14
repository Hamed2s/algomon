import { createHash, createHmac, randomBytes, randomInt, timingSafeEqual } from 'node:crypto';
import { cookies, headers } from 'next/headers';
import { db } from './db';
import { deliverCode } from './deliver';
import type { Identifier } from './identifier';

const SESSION_COOKIE = 'algomon_session';
const PENDING_COOKIE = 'algomon_login';
const SESSION_DAYS = 30;
const CODE_MINUTES = 5;
const MAX_ATTEMPTS = 5;

export type User = { id: number; displayName: string; email: string | null; mobile: string | null; role: 'user' | 'admin' };

function secret(): string {
  const s = process.env.AUTH_SECRET;
  if (s && s.length >= 32) return s;
  if (process.env.NODE_ENV === 'production') throw new Error('AUTH_SECRET must be set (32+ characters) in production');
  return 'development-only-secret-do-not-use-live';
}

const hashCode = (identifier: string, code: string) => createHmac('sha256', secret()).update(identifier + ':' + code).digest('hex');
const hashToken = (token: string) => createHash('sha256').update(token).digest('hex');

async function clientIp(): Promise<string | null> {
  const h = await headers();
  return h.get('x-forwarded-for')?.split(',')[0].trim() || h.get('x-real-ip') || null;
}

export type SendResult = 'sent' | 'wait' | 'too_many' | 'not_delivered';

// One code a minute, five an hour per address, thirty an hour per network address.
export async function sendLoginCode(id: Identifier): Promise<SendResult> {
  const pool = db(), ip = await clientIp();
  const { rows } = await pool.query(
    `select count(*) filter (where created_at > now() - interval '60 seconds')::int as last_minute,
            count(*) filter (where created_at > now() - interval '1 hour')::int as last_hour
     from login_codes where identifier = $1`, [id.value]);
  if (rows[0].last_minute > 0) return 'wait';
  if (rows[0].last_hour >= 5) return 'too_many';
  if (ip) {
    const byIp = await pool.query(`select count(*)::int as n from login_codes where ip = $1 and created_at > now() - interval '1 hour'`, [ip]);
    if (byIp.rows[0].n >= 30) return 'too_many';
  }
  const code = String(randomInt(0, 1_000_000)).padStart(6, '0');
  await pool.query(
    `insert into login_codes (channel, identifier, code_hash, expires_at, ip)
     values ($1, $2, $3, now() + ($4 || ' minutes')::interval, $5)`, [id.channel, id.value, hashCode(id.value, code), CODE_MINUTES, ip]);
  return (await deliverCode(id, code)) ? 'sent' : 'not_delivered';
}

export type VerifyResult = { ok: true; user: User; isNew: boolean } | { ok: false; reason: 'wrong' | 'expired' | 'locked' };

// Checks the newest unused code for this address. Five wrong tries lock that code.
export async function verifyLoginCode(id: Identifier, code: string): Promise<VerifyResult> {
  const client = await db().connect();
  try {
    await client.query('begin');
    const { rows } = await client.query(
      `select id, code_hash, attempts, expires_at < now() as expired from login_codes
       where identifier = $1 and consumed_at is null order by created_at desc limit 1 for update`, [id.value]);
    const row = rows[0];
    if (!row || row.expired) { await client.query('rollback'); return { ok: false, reason: 'expired' }; }
    if (row.attempts >= MAX_ATTEMPTS) { await client.query('rollback'); return { ok: false, reason: 'locked' }; }
    const a = Buffer.from(row.code_hash, 'hex'), b = Buffer.from(hashCode(id.value, code), 'hex');
    if (a.length !== b.length || !timingSafeEqual(a, b)) {
      await client.query('update login_codes set attempts = attempts + 1 where id = $1', [row.id]);
      await client.query('commit');
      return { ok: false, reason: row.attempts + 1 >= MAX_ATTEMPTS ? 'locked' : 'wrong' };
    }
    await client.query('update login_codes set consumed_at = now() where id = $1', [row.id]);
    const column = id.channel === 'email' ? 'email' : 'mobile';
    let found = await client.query(`select id, display_name, email, mobile, role from users where ${column} = $1`, [id.value]);
    const isNew = found.rows.length === 0;
    if (isNew) found = await client.query(`insert into users (${column}) values ($1) returning id, display_name, email, mobile, role`, [id.value]);
    await client.query('commit');
    return { ok: true, user: toUser(found.rows[0]), isNew };
  } catch (e) {
    await client.query('rollback');
    throw e;
  } finally {
    client.release();
  }
}

function toUser(r: Record<string, unknown>): User {
  return { id: r.id as number, displayName: r.display_name as string, email: (r.email as string) ?? null, mobile: (r.mobile as string) ?? null, role: r.role as User['role'] };
}

const cookieBase = { httpOnly: true, sameSite: 'lax' as const, secure: process.env.NODE_ENV === 'production', path: '/' };

export async function startSession(userId: number): Promise<void> {
  const token = randomBytes(32).toString('base64url');
  await db().query(`insert into sessions (token_hash, user_id, expires_at) values ($1, $2, now() + ($3 || ' days')::interval)`, [hashToken(token), userId, SESSION_DAYS]);
  (await cookies()).set(SESSION_COOKIE, token, { ...cookieBase, maxAge: SESSION_DAYS * 86400 });
}

export async function endSession(): Promise<void> {
  const jar = await cookies(), token = jar.get(SESSION_COOKIE)?.value;
  if (token) await db().query('delete from sessions where token_hash = $1', [hashToken(token)]);
  jar.delete(SESSION_COOKIE);
}

export async function currentUser(): Promise<User | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const { rows } = await db().query(
    `select u.id, u.display_name, u.email, u.mobile, u.role from sessions s join users u on u.id = s.user_id
     where s.token_hash = $1 and s.expires_at > now()`, [hashToken(token)]);
  return rows.length ? toUser(rows[0]) : null;
}

// The address a code was sent to travels between the two login steps in a short-lived cookie, never in the page address.
export async function rememberPending(id: Identifier): Promise<void> {
  (await cookies()).set(PENDING_COOKIE, JSON.stringify(id), { ...cookieBase, maxAge: 15 * 60 });
}

export async function pendingIdentifier(): Promise<Identifier | null> {
  const raw = (await cookies()).get(PENDING_COOKIE)?.value;
  if (!raw) return null;
  try {
    const v = JSON.parse(raw);
    return (v.channel === 'email' || v.channel === 'mobile') && typeof v.value === 'string' ? v : null;
  } catch { return null; }
}

export async function clearPending(): Promise<void> {
  (await cookies()).delete(PENDING_COOKIE);
}

export async function setDisplayName(userId: number, name: string): Promise<void> {
  await db().query('update users set display_name = $2 where id = $1', [userId, name]);
}

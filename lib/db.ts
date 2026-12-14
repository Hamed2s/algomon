import { Pool } from 'pg';

// One pool for the whole server process (kept across hot reloads in development).
const g = globalThis as unknown as { __algomonPool?: Pool };

export function db(): Pool {
  if (!g.__algomonPool) {
    const url = process.env.DATABASE_URL;
    if (!url) throw new Error('DATABASE_URL is not set');
    g.__algomonPool = new Pool({ connectionString: url, max: 10 });
  }
  return g.__algomonPool;
}

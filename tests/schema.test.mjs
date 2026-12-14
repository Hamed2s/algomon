// Rules the database itself must hold. Each test runs in a transaction that is rolled back.
import test from 'node:test';
import assert from 'node:assert/strict';
import pg from 'pg';

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
test.after(() => pool.end());

async function inTx(fn) {
  const c = await pool.connect();
  try { await c.query('begin'); return await fn(c); } finally { await c.query('rollback'); c.release(); }
}
const add = (c, slug, extra = {}) => {
  const row = { slug, catalog_id: 'robots', name: slug, feature: 'x', price_usdt: 10, trial_enabled: false, full_auto: false, tech_rank: null, ...extra };
  const keys = Object.keys(row);
  return c.query(`insert into products (${keys.join(',')}) values (${keys.map((_, i) => '$' + (i + 1)).join(',')}) returning id`, keys.map((k) => row[k]));
};

test('a technical rank needs a fully automatic robot', () => inTx(async (c) => {
  await assert.rejects(add(c, 't-signal', { tech_rank: 50 }), /rank_needs_full_auto/);
}));

test('an indicator can never hold a technical rank', () => inTx(async (c) => {
  await assert.rejects(add(c, 't-ind', { catalog_id: 'indicators', full_auto: true, tech_rank: 51 }), /rank_needs_full_auto/);
}));

test('two robots cannot share a rank, and ranks stay within 1 to 100', () => inTx(async (c) => {
  await add(c, 't-a', { full_auto: true, tech_rank: 77 });
  await c.query('savepoint s');
  await assert.rejects(add(c, 't-b', { full_auto: true, tech_rank: 77 }), /duplicate key/);
  await c.query('rollback to s');
  await assert.rejects(add(c, 't-c', { full_auto: true, tech_rank: 101 }), /check/);
}));

test('a free product cannot offer a trial', () => inTx(async (c) => {
  await assert.rejects(add(c, 't-free', { price_usdt: 0, trial_enabled: true }), /free_has_no_trial/);
}));

test('weekly participants: each member once, the author never, old comments not at all', () => inTx(async (c) => {
  const u = async (n) => (await c.query('insert into users (display_name) values ($1) returning id', [n])).rows[0].id;
  const [author, a, b, old] = [await u('author'), await u('a'), await u('b'), await u('old')];
  const idea = (await c.query(`insert into ideas (slug, kind, author_id, title, status, published_at) values ('t-idea','robot',$1,'t','published',now()) returning id`, [author])).rows[0].id;
  await c.query(`insert into idea_comments (idea_id, user_id, body, created_at) values
    ($1,$2,'1',now()), ($1,$2,'2',now()), ($1,$3,'3',now()), ($1,$4,'own',now()), ($1,$5,'stale', now() - interval '8 days')`, [idea, a, b, author, old]);
  const { rows } = await c.query(`select count(distinct cm.user_id)::int as people from idea_comments cm join ideas i on i.id = cm.idea_id
    where i.id = $1 and cm.user_id <> i.author_id and cm.created_at > now() - interval '7 days'`, [idea]);
  assert.equal(rows[0].people, 2);
}));

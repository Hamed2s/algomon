import { db } from './db';
import { fa, faAmount, faGroup } from './fa';

export type CatalogId = 'robots' | 'indicators' | 'tools';
export type Sort = 'new' | 'pop' | 'sold' | 'cheap' | 'exp';
export const SORTS: { id: Sort; label: string }[] = [
  { id: 'new', label: 'جدیدترین' },
  { id: 'pop', label: 'محبوب‌ترین' },
  { id: 'sold', label: 'پرفروش‌ترین' },
  { id: 'cheap', label: 'ارزان‌ترین' },
  { id: 'exp', label: 'گران‌ترین' },
];

export type Catalog = { id: CatalogId; title: string; noun: string; intro: string };
export type Subgroup = { slug: string; title: string };
export type Product = {
  id: number; slug: string; catalog: CatalogId; name: string; feature: string; description: string; platform: string;
  usdt: number; free: boolean; trial: boolean; fullAuto: boolean; rank: number | null;
  chartKind: string; chartSeed: number; ratingAvg: number; ratingCount: number;
  groups: string[];
  // ready-to-show Persian strings
  priceText: string; rialText: string; ratingText: string; accessText: string; groupText: string;
};

// Popularity until the real formula is decided: the average pulled toward zero when votes are few.
const ORDER: Record<Sort, string> = {
  new: 'p.published_at desc',
  pop: '(p.rating_avg * p.rating_count / (p.rating_count + 10.0)) desc, p.published_at desc',
  sold: 'p.sales_count desc, p.published_at desc',
  cheap: 'p.price_usdt asc, p.published_at desc',
  exp: 'p.price_usdt desc, p.published_at desc',
};

const SELECT = `
  select p.id, p.slug, p.catalog_id, p.name, p.feature, p.description, p.platform, p.price_usdt, p.trial_enabled, p.full_auto,
         p.tech_rank, p.chart_kind, p.chart_seed, p.rating_avg, p.rating_count,
         coalesce((select array_agg(s.title order by s.position) from product_subgroups ps join subgroups s on s.id = ps.subgroup_id
                   where ps.product_id = p.id), '{}') as groups
  from products p`;

export async function usdtRate(): Promise<number> {
  const { rows } = await db().query("select value from settings where key = 'usdt_rial_rate'");
  return rows.length ? Number(rows[0].value) : 0;
}

type Row = Record<string, unknown>;

function toProduct(r: Row, rate: number): Product {
  const usdt = Number(r.price_usdt), free = usdt === 0, trial = !free && Boolean(r.trial_enabled);
  const groups = (r.groups as string[]).map((g) => g.replace(/^(ربات‌های|اندیکاتورهای) /, ''));
  return {
    id: r.id as number, slug: r.slug as string, catalog: r.catalog_id as CatalogId, name: r.name as string, feature: r.feature as string,
    description: r.description as string, platform: r.platform as string, usdt, free, trial, fullAuto: Boolean(r.full_auto),
    rank: (r.tech_rank as number | null) ?? null, chartKind: r.chart_kind as string, chartSeed: r.chart_seed as number,
    ratingAvg: Number(r.rating_avg), ratingCount: r.rating_count as number, groups,
    priceText: free ? 'رایگان' : `${faAmount(usdt)} تتر`,
    rialText: free ? 'لایسنس نسخهٔ کامل' : rate ? `${faGroup(usdt * rate)} ریال` : '',
    ratingText: r.rating_count ? `${fa(Number(r.rating_avg).toFixed(1))} (${fa(r.rating_count as number)} رأی)` : 'بدون رأی',
    accessText: free ? 'نسخهٔ کامل رایگان' : trial ? 'تست ۱۰ روزه' : 'بدون تست',
    groupText: groups.join(' و '),
  };
}

export async function getCatalog(id: CatalogId): Promise<{ catalog: Catalog; subgroups: Subgroup[] }> {
  const pool = db();
  const [c, s] = await Promise.all([
    pool.query('select id, title, noun, intro from catalogs where id = $1', [id]),
    pool.query('select slug, title from subgroups where catalog_id = $1 order by position', [id]),
  ]);
  return { catalog: c.rows[0], subgroups: s.rows };
}

export type Filter = { subs: string[]; free: boolean; trial: boolean; sort: Sort };

// A product in several chosen subgroups still comes back once.
export async function listProducts(catalog: CatalogId, f: Filter): Promise<Product[]> {
  const where = ['p.catalog_id = $1', 'p.published_at is not null'];
  const args: unknown[] = [catalog];
  if (f.subs.length) {
    args.push(f.subs);
    where.push(`exists (select 1 from product_subgroups ps join subgroups s on s.id = ps.subgroup_id
                        where ps.product_id = p.id and s.slug = any($${args.length}))`);
  }
  const access: string[] = [];
  if (f.free) access.push('p.price_usdt = 0');
  if (f.trial) access.push('(p.price_usdt > 0 and p.trial_enabled)');
  if (access.length) where.push(`(${access.join(' or ')})`);
  const [rate, res] = await Promise.all([usdtRate(), db().query(`${SELECT} where ${where.join(' and ')} order by ${ORDER[f.sort]}`, args)]);
  return res.rows.map((r) => toProduct(r, rate));
}

// Ranked fully automatic robots, best first. Empty ranks are simply absent.
export async function rankedRobots(limit = 100): Promise<Product[]> {
  const [rate, res] = await Promise.all([usdtRate(), db().query(
    `${SELECT} where p.tech_rank is not null and p.published_at is not null order by p.tech_rank asc limit $1`, [limit])]);
  return res.rows.map((r) => toProduct(r, rate));
}

export async function newestProducts(catalog: CatalogId | null, limit = 6): Promise<Product[]> {
  const [rate, res] = await Promise.all([usdtRate(), db().query(
    `${SELECT} where p.published_at is not null and ($1::text is null or p.catalog_id = $1) order by p.published_at desc limit $2`, [catalog, limit])]);
  return res.rows.map((r) => toProduct(r, rate));
}

export async function getProduct(slug: string): Promise<(Product & { features: string[] }) | null> {
  const [rate, res] = await Promise.all([usdtRate(), db().query(`${SELECT} where p.slug = $1 and p.published_at is not null`, [slug])]);
  if (!res.rows.length) return null;
  const f = await db().query('select body from product_features where product_id = $1 order by position', [res.rows[0].id]);
  return { ...toProduct(res.rows[0], rate), features: f.rows.map((r) => r.body) };
}

export const KIND_LABEL: Record<string, string> = { strategy: 'استراتژی', robot: 'ربات', statement: 'استیتمنت معاملاتی', other: 'پیشنهاد دیگر' };

export type IdeaRow = { slug: string; title: string; question: string; kindLabel: string; author: string; people: number; peopleText: string };

// People in the last 7 days: each member once however many comments, the idea's author never.
// (The spec leaves the week boundary open; a rolling 7 days is used until that is decided.)
export async function ideas(order: 'hot' | 'new', limit = 3): Promise<IdeaRow[]> {
  const { rows } = await db().query(
    `select i.slug, i.title, i.question, i.kind, u.display_name as author,
            (select count(distinct c.user_id) from idea_comments c
             where c.idea_id = i.id and c.user_id <> i.author_id and c.created_at > now() - interval '7 days')::int as people
     from ideas i join users u on u.id = i.author_id
     where i.status = 'published'
     order by ${order === 'hot' ? 'people desc, i.published_at desc' : 'i.published_at desc'} limit $1`, [limit]);
  return rows.map((r) => ({ slug: r.slug, title: r.title, question: r.question, kindLabel: KIND_LABEL[r.kind] ?? r.kind, author: r.author, people: r.people, peopleText: fa(r.people) }));
}

import Link from 'next/link';
import Chart from './Chart';
import ProductRow, { ProductHead } from './ProductRow';
import SortSelect from './SortSelect';
import { getCatalog, listProducts, rankedRobots, SORTS, type CatalogId, type Sort } from '@/lib/catalog';
import { fa } from '@/lib/fa';

export type CatalogQuery = { sub?: string | string[]; free?: string; trial?: string; sort?: string; view?: string };

const HERO: Record<CatalogId, { kind: string; seed: number }> = {
  robots: { kind: 'position', seed: 7 }, indicators: { kind: 'channel', seed: 5 }, tools: { kind: 'replay', seed: 14 },
};

// Every filter lives in the address, so a filtered list can be bookmarked, shared and opened from the menu.
export default async function CatalogPage({ id, query }: { id: CatalogId; query: CatalogQuery }) {
  const { catalog, subgroups } = await getCatalog(id);
  const asked = ([] as string[]).concat(query.sub ?? []);
  const subs = subgroups.filter((s) => asked.includes(s.slug)).map((s) => s.slug);
  const free = query.free === '1', trial = query.trial === '1';
  const sort: Sort = SORTS.some((s) => s.id === query.sort) ? (query.sort as Sort) : 'new';
  const rankView = id === 'robots' && query.view === 'rank';
  const base = `/${id}`;
  const url = (next: { subs?: string[]; free?: boolean; trial?: boolean; sort?: Sort }) => {
    const q = new URLSearchParams();
    for (const s of next.subs ?? subs) q.append('sub', s);
    if (next.free ?? free) q.set('free', '1');
    if (next.trial ?? trial) q.set('trial', '1');
    const so = next.sort ?? sort;
    if (so !== 'new') q.set('sort', so);
    const text = q.toString();
    return text ? `${base}?${text}` : base;
  };
  const items = rankView ? [] : await listProducts(id, { subs, free, trial, sort });
  const ranked = rankView ? await rankedRobots() : [];
  const any = subs.length > 0 || free || trial;
  const withRank = id === 'robots';
  return (
    <>
      <section className="sec hero" style={{ paddingBottom: 32 }}>
        <Chart hero kind={HERO[id].kind} seed={HERO[id].seed} candles={30} className="hcv" />
        <div className="hero-text tight" data-hero-text>
          <nav aria-label="مسیر صفحه" className="crumbs" data-fx="200 0 -400 -40 0 0 1"><Link href="/">صفحهٔ اصلی</Link><span aria-hidden="true">/</span><span>{catalog.title}</span></nav>
          <h1 className="h1 big" data-fx="260 -40 -700 -35 10 .08 1">{catalog.title}</h1>
          <p className="lead" data-fx="320 40 -500 -30 0 .18 1">{catalog.intro}</p>
        </div>
      </section>

      <section className="sec" style={{ paddingTop: 0, paddingBottom: 64 }}>
        {withRank && (
          <nav aria-label="نمای فهرست" className="tabs" style={{ gap: '4px 32px', marginBottom: 8 }} data-fx="0 80 -300 0 -50 .3 1">
            <Link href={base} scroll={false} className={'tab' + (rankView ? '' : ' on')}>همهٔ ربات‌ها</Link>
            <Link href={`${base}?view=rank`} scroll={false} className={'tab' + (rankView ? ' on' : '')}>رتبه‌بندی ۱ تا ۱۰۰ الگومان</Link>
          </nav>
        )}

        {!rankView && (
          <>
            <div className="filters" data-fx="0 80 -300 0 -50 .4 1">
              <span className="mu" style={{ fontSize: 13 }}>زیرگروه</span>
              {subgroups.map((s) => {
                const on = subs.includes(s.slug);
                return <Link key={s.slug} scroll={false} href={url({ subs: on ? subs.filter((x) => x !== s.slug) : [...subs, s.slug] })} className={'tg' + (on ? ' on' : '')} aria-pressed={on} role="button">{s.title.replace(/^(ربات‌های|اندیکاتورهای) /, '')}</Link>;
              })}
              <span className="mu" style={{ fontSize: 13, marginInlineStart: 18 }}>نوع دسترسی</span>
              <Link scroll={false} href={url({ free: !free })} className={'tg' + (free ? ' on' : '')} aria-pressed={free} role="button">رایگان</Link>
              <Link scroll={false} href={url({ trial: !trial })} className={'tg' + (trial ? ' on' : '')} aria-pressed={trial} role="button">دارای تست ۱۰ روزه</Link>
              <SortSelect value={sort} options={SORTS.map((s) => ({ ...s, href: url({ sort: s.id }) }))} />
            </div>
            <div className="status">
              <span>{fa(items.length)} {catalog.noun}</span>
              {any && <Link href={sort === 'new' ? base : `${base}?sort=${sort}`} scroll={false} className="clear">برداشتن فیلترها</Link>}
            </div>
            <ProductHead noun={catalog.noun} withRank={withRank} />
            {items.map((p, i) => <ProductRow key={p.slug} p={p} index={i} withRank={withRank} />)}
            {items.length === 0 && <p style={{ padding: '40px 0', borderTop: '1px solid var(--ln)', fontSize: 18 }}>با این فیلترها {catalog.noun}ی پیدا نشد. یکی از فیلترها را بردار.</p>}
            <div className="rows-end" />
          </>
        )}

        {rankView && (
          <>
            <p className="mu" style={{ padding: '14px 0 18px', fontSize: 15, maxWidth: 620 }}>رتبهٔ فنی را تیم فنی الگومان فقط به ربات‌های تمام‌اتوماتیک می‌دهد و از امتیاز کاربران جداست.</p>
            {ranked.map((p, i) => (
              <Link key={p.slug} href={`/products/${p.slug}`} className="rowk" data-chart-row data-fx={i % 2 ? '-460 0 -700 24 0 0' : '460 0 -700 -24 0 0'}>
                <span className={'num k' + (p.rank === 1 ? ' n1' : '')}>{fa(p.rank ?? '')}</span>
                <div><h3 className="top-name k">{p.name}</h3><p className="mu" style={{ fontSize: 16 }}>{p.feature}</p></div>
                <div className="pr"><div className="price">{p.priceText}</div><div className="mu tiny">{p.rialText}</div><div className="mu small">★ {p.ratingText}</div></div>
                <Chart kind={p.chartKind} seed={p.chartSeed} candles={22} height={170} />
              </Link>
            ))}
            <p className="mu small" style={{ padding: '18px 0 0', borderTop: '1px solid var(--ln)' }}>فهرست تا جایگاه ۱۰۰ ادامه دارد. فقط رتبه‌هایی که ربات دارند نمایش داده می‌شوند.</p>
          </>
        )}
      </section>
    </>
  );
}

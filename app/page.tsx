import Link from 'next/link';
import Chart from '@/components/Chart';
import ProductRow, { ProductHead } from '@/components/ProductRow';
import { ideas, newestProducts, rankedRobots, type CatalogId } from '@/lib/catalog';
import { fa } from '@/lib/fa';

const TABS: { id: string; label: string; catalog: CatalogId | null }[] = [
  { id: 'all', label: 'همه', catalog: null },
  { id: 'robots', label: 'ربات‌ها', catalog: 'robots' },
  { id: 'indicators', label: 'اندیکاتورها', catalog: 'indicators' },
  { id: 'tools', label: 'ابزارها', catalog: 'tools' },
];

export default async function Home({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const asked = (await searchParams).tab;
  const tab = TABS.find((t) => t.id === asked) ?? TABS[0];
  const [top, hot, fresh] = await Promise.all([rankedRobots(3), ideas('hot', 3), newestProducts(tab.catalog, 6)]);
  const fx = ['460 0 -700 -24 0 0', '-460 0 -700 24 0 0'];
  return (
    <>
      <section className="sec hero" style={{ paddingTop: 64 }}>
        <Chart hero kind="trend" seed={5} candles={32} className="hcv" />
        <div className="hero-text" data-hero-text>
          <span className="eyebrow" data-fx="200 0 -400 -40 0 0 1">فروشگاه ربات، اندیکاتور و ابزار معاملاتی</span>
          <h1 className="h1 hh" data-fx="260 -40 -700 -35 10 .08 1">ربات معامله‌گرت را از روی رتبه انتخاب کن</h1>
          <p className="lead" data-fx="320 40 -500 -30 0 .18 1">ربات‌های تمام‌اتوماتیک را با رتبهٔ فنی الگومان مقایسه کن، قبل از خرید ۱۰ روز امتحان کن، یا ایدهٔ خودت را به محصول تبدیل کن.</p>
          <div className="actions" data-fx="0 160 -300 0 -50 .28 1">
            <Link href="/robots?view=rank" className="btn">مشاهدهٔ رتبه‌بندی کامل</Link>
            <Link href="/community" className="lnk">ایده‌ات را بفرست ←</Link>
          </div>
          <div className="facts" data-fx="0 120 -200 0 -40 .38 1">
            <span>متاتریدر ۵</span><span aria-hidden="true">/</span><span>تست ۱۰ روزه</span><span aria-hidden="true">/</span><span>پرداخت ریالی و تتری</span>
          </div>
        </div>
      </section>

      <section className="sec" id="top3">
        <div className="head">
          <div data-fx="300 0 -300 -40 0 0">
            <span className="mu small">رتبه‌بندی ربات‌های تمام‌اتوماتیک</span>
            <h2 className="h2">سه ربات برتر الگومان</h2>
          </div>
          <Link href="/robots?view=rank" className="more" data-fx="-300 0 -300 40 0 0">مشاهدهٔ رتبه‌بندی کامل ←</Link>
        </div>
        {top.map((p, i) => (
          <Link key={p.slug} href={`/products/${p.slug}`} className="row3" data-chart-row data-fx={fx[i % 2]}>
            <span className={'num' + (p.rank === 1 ? ' n1' : '')}>{fa(p.rank ?? '')}</span>
            <div>
              <span className="mu small">رتبهٔ فنی {fa(p.rank ?? '')} الگومان</span>
              <h3 className="top-name">{p.name}</h3>
              <p className="mu" style={{ fontSize: 17 }}>{p.feature}</p>
            </div>
            <Chart kind={p.chartKind} seed={p.chartSeed} candles={22} height={200} />
          </Link>
        ))}
        <div className="rows-end" />
      </section>

      <section className="sec" id="ideas">
        <div className="head">
          <h2 className="h2" data-fx="300 0 -300 -40 0 0">ایده‌های پرگفت‌وگوی هفته</h2>
          <Link href="/community" className="more" data-fx="-300 0 -300 40 0 0">همهٔ ایده‌ها ←</Link>
        </div>
        {hot.map((i) => (
          <Link key={i.slug} href="/community" className="rowi" data-fx="0 140 -500 0 -75 0">
            <div><div className="count">{i.peopleText}</div><div className="mu tiny">مشارکت‌کننده</div></div>
            <div className="idea-title">{i.title}</div>
            <div className="mt">{i.kindLabel} / {i.author}</div>
          </Link>
        ))}
        <div className="rows-end" />
      </section>

      <section className="sec" id="new" style={{ paddingBottom: 64 }}>
        <div className="head" style={{ marginBottom: 12 }}>
          <h2 className="h2" data-fx="300 0 -300 -40 0 0">تازه‌ترین محصولات</h2>
        </div>
        <nav aria-label="نوع محصول" className="tabs" style={{ marginBottom: 20 }} data-fx="0 80 -300 0 -50 0">
          {TABS.map((t) => (
            <Link key={t.id} href={t.id === 'all' ? '/#new' : `/?tab=${t.id}#new`} scroll={false} className={'tab' + (t === tab ? ' on' : '')} aria-current={t === tab ? 'true' : undefined}>{t.label}</Link>
          ))}
        </nav>
        <ProductHead noun="محصول" />
        {fresh.map((p, i) => <ProductRow key={p.slug} p={p} index={i} />)}
        <div className="rows-end" />
      </section>
    </>
  );
}

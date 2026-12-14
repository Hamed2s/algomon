import Link from 'next/link';
import { notFound } from 'next/navigation';
import Chart from '@/components/Chart';
import { getCatalog, getProduct } from '@/lib/catalog';
import { fa } from '@/lib/fa';

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const p = await getProduct(decodeURIComponent((await params).slug));
  return { title: p ? p.name : 'محصول پیدا نشد' };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const p = await getProduct(decodeURIComponent((await params).slug));
  if (!p) notFound();
  const { catalog } = await getCatalog(p.catalog);
  return (
    <>
      <section className="sec hero" style={{ paddingBottom: 40 }}>
        <Chart hero kind={p.chartKind} seed={p.chartSeed} candles={30} className="hcv" />
        <div className="hero-text tight hh" data-hero-text style={{ gap: 12 }}>
          <nav aria-label="مسیر صفحه" className="crumbs" data-fx="200 0 -400 -40 0 0 1"><Link href="/">صفحهٔ اصلی</Link><span aria-hidden="true">/</span><Link href={`/${p.catalog}`}>{catalog.title}</Link><span aria-hidden="true">/</span><span>{p.name}</span></nav>
          <span className="eyebrow" data-fx="200 0 -400 -40 0 .05 1">{catalog.noun} {p.groupText}{p.rank ? ` / رتبهٔ فنی ${fa(p.rank)} الگومان` : ''}</span>
          <h1 className="h1 big" data-fx="260 -40 -700 -35 10 .08 1">{p.name}</h1>
          <p className="lead" data-fx="320 40 -500 -30 0 .18 1">{p.feature}</p>
          <div data-fx="0 160 -300 0 -50 .28 1" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', gap: '4px 18px', paddingTop: 14 }}>
            <span className="buy-price">{p.priceText}</span>
            <span className="mu" style={{ fontSize: 15 }}>{p.free ? p.rialText : `${p.rialText} با نرخ لحظه‌ای`}</span>
          </div>
          <div className="actions" data-fx="0 160 -300 0 -50 .34 1">
            <Link href="/login" className="btn">{p.free ? 'دریافت لایسنس رایگان' : 'خرید محصول'}</Link>
            {p.trial && <Link href="/login" className="lnk">دریافت تست ۱۰ روزه</Link>}
          </div>
          {p.trial && <p className="mu small" data-fx="0 120 -200 0 -40 .4 1" style={{ maxWidth: 480 }}>تست از لحظهٔ صدور لایسنس ۱۰ روز کامل است و برای هر حساب فقط یک بار صادر می‌شود.</p>}
        </div>
      </section>

      <section className="sec" style={{ paddingBottom: 64 }}>
        <div className="split">
          <div>
            <h2 className="h2" data-fx="300 0 -300 -40 0 0" style={{ marginBottom: 16 }}>مشخصات</h2>
            <div className="kv" data-fx="0 120 -400 0 -70 0"><span className="mu small">پلتفرم اجرا</span><b>{p.platform}</b></div>
            <div className="kv" data-fx="0 120 -400 0 -70 0"><span className="mu small">زیرگروه</span><b>{p.groupText}</b></div>
            <div className="kv" data-fx="0 120 -400 0 -70 0"><span className="mu small">روش دریافت</span><b>لایسنس و راهنمای فعال‌سازی در پنل، بخش «محصولات من»</b></div>
            <div className="kv" data-fx="0 120 -400 0 -70 0"><span className="mu small">دسترسی</span><b>{p.accessText}</b></div>
            <div className="kv" data-fx="0 120 -400 0 -70 0" style={{ borderBottom: '1px solid var(--ln)' }}><span className="mu small">امتیاز کاربران</span><b>★ {p.ratingText}</b></div>
          </div>
          <div>
            <h2 className="h2" data-fx="300 0 -300 -40 0 0" style={{ marginBottom: 16 }}>ویژگی‌ها</h2>
            {p.features.length > 0
              ? <ul className="feat">{p.features.map((f) => <li key={f} data-fx="-300 0 -500 30 0 0">{f}</li>)}</ul>
              : <p className="mu">هنوز ویژگی‌ای برای این محصول ثبت نشده است.</p>}
            {p.description && <p className="mu" style={{ paddingTop: 18, fontSize: 16 }}>{p.description}</p>}
          </div>
        </div>
      </section>
    </>
  );
}

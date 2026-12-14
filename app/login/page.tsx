import Link from 'next/link';
import { redirect } from 'next/navigation';
import Chart from '@/components/Chart';
import { OneFieldForm } from '@/components/Forms';
import { currentUser } from '@/lib/auth';
import { authMethods } from '@/lib/settings';
import { requestCode } from './actions';

export const metadata = { title: 'ورود و ثبت‌نام' };

export default async function LoginPage() {
  if (await currentUser()) redirect('/panel');
  const m = await authMethods();
  const label = m.email && m.mobile ? 'ایمیل یا شمارهٔ موبایل' : m.email ? 'ایمیل' : 'شمارهٔ موبایل';
  return (
    <section className="sec hero" style={{ paddingBottom: 72 }}>
      <Chart hero kind="trend" seed={9} candles={28} className="hcv" />
      <div className="hero-text narrow" data-hero-text style={{ gap: 18 }}>
        <nav aria-label="مسیر صفحه" className="crumbs" data-fx="200 0 -400 -40 0 0 1"><Link href="/">صفحهٔ اصلی</Link><span aria-hidden="true">/</span><span>ورود و ثبت‌نام</span></nav>
        <h1 className="h1 mid" data-fx="260 -40 -700 -35 10 .08 1">ورود به الگومان</h1>
        <p className="mu" data-fx="320 40 -500 -30 0 .18 1">رمز عبور لازم نیست. یک کد شش‌رقمی برایت می‌فرستیم. اگر حساب نداری، با همین کد ساخته می‌شود.</p>
        <div data-fx="0 160 -300 0 -50 .28 1" style={{ alignSelf: 'stretch' }}>
          <OneFieldForm action={requestCode} name="identifier" label={label} cta="فرستادن کد" autoComplete="username" dir="ltr" />
        </div>
        <p className="mu small" data-fx="0 120 -200 0 -40 .38 1">مهمان همهٔ صفحه‌ها و گفت‌وگوها را می‌بیند. برای خرید، تست ۱۰ روزه، نظر و ارسال پیشنهاد باید وارد شوی.</p>
      </div>
    </section>
  );
}

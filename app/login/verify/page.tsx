import Link from 'next/link';
import { redirect } from 'next/navigation';
import { OneFieldForm } from '@/components/Forms';
import { pendingIdentifier } from '@/lib/auth';
import { maskIdentifier } from '@/lib/identifier';
import { verifyCode } from '../actions';

export const metadata = { title: 'وارد کردن کد' };

export default async function VerifyPage() {
  const id = await pendingIdentifier();
  if (!id) redirect('/login');
  return (
    <section className="sec" style={{ paddingTop: 64, paddingBottom: 96 }}>
      <div className="hero-text narrow" style={{ gap: 18 }}>
        <h1 className="h1 mid">کد را وارد کن</h1>
        <p className="mu">کد شش‌رقمی را به <b dir="ltr" style={{ color: 'var(--tx)' }}>{maskIdentifier(id)}</b> فرستادیم. پنج دقیقه اعتبار دارد.</p>
        <div style={{ alignSelf: 'stretch' }}>
          <OneFieldForm action={verifyCode} name="code" label="کد شش‌رقمی" cta="ورود" inputMode="numeric" autoComplete="one-time-code" maxLength={6} dir="ltr" />
        </div>
        <Link href="/login" className="mu small" style={{ borderBottom: '1px solid var(--mu)', padding: '10px 0' }}>کد نرسید یا نشانی اشتباه است؟ از اول شروع کن</Link>
      </div>
    </section>
  );
}

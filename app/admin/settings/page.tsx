import Link from 'next/link';
import { notFound } from 'next/navigation';
import AuthSettingsForm from '@/components/AuthSettingsForm';
import { currentUser } from '@/lib/auth';
import { authMethods } from '@/lib/settings';

export const metadata = { title: 'تنظیمات مدیر' };

export default async function AdminSettingsPage() {
  const user = await currentUser();
  if (!user || user.role !== 'admin') notFound();   // the page does not exist for anyone else
  const m = await authMethods();
  return (
    <section className="sec" style={{ paddingTop: 48, paddingBottom: 96 }}>
      <nav aria-label="مسیر صفحه" className="crumbs"><Link href="/">صفحهٔ اصلی</Link><span aria-hidden="true">/</span><Link href="/panel">پنل من</Link><span aria-hidden="true">/</span><span>تنظیمات مدیر</span></nav>
      <h1 className="h1 mid" style={{ marginBottom: 8 }}>تنظیمات مدیر</h1>
      <h2 className="h2" style={{ fontSize: 30, margin: '28px 0 6px' }}>روش‌های ورود</h2>
      <p className="mu" style={{ marginBottom: 20, maxWidth: 560 }}>هر روشی که خاموش شود از صفحهٔ ورود برداشته می‌شود. کسانی که الان وارد هستند بیرون نمی‌افتند.</p>
      <AuthSettingsForm email={m.email} mobile={m.mobile} />
    </section>
  );
}

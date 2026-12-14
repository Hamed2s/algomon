import Link from 'next/link';
import { redirect } from 'next/navigation';
import { currentUser } from '@/lib/auth';
import { logout } from '../login/actions';

export const metadata = { title: 'پنل من' };

export default async function PanelPage() {
  const user = await currentUser();
  if (!user) redirect('/login');
  if (!user.displayName) redirect('/welcome');
  return (
    <section className="sec" style={{ paddingTop: 48, paddingBottom: 96 }}>
      <nav aria-label="مسیر صفحه" className="crumbs"><Link href="/">صفحهٔ اصلی</Link><span aria-hidden="true">/</span><span>پنل من</span></nav>
      <h1 className="h1 mid" style={{ marginBottom: 24 }}>پنل من</h1>
      <div className="kv"><span className="mu small">نام نمایشی</span><b>{user.displayName} <Link href="/welcome" className="mu small" style={{ fontWeight: 400, borderBottom: '1px solid var(--mu)', marginInlineStart: 12 }}>تغییر</Link></b></div>
      {user.email && <div className="kv"><span className="mu small">ایمیل</span><b dir="ltr" style={{ textAlign: 'end' }}>{user.email}</b></div>}
      {user.mobile && <div className="kv"><span className="mu small">موبایل</span><b dir="ltr" style={{ textAlign: 'end' }}>{'0' + user.mobile.slice(3)}</b></div>}
      <div className="kv" style={{ borderBottom: '1px solid var(--ln)' }}><span className="mu small">محصولات، پیشنهادها و سفارش‌ها</span><b>این بخش‌ها هنوز ساخته نشده‌اند.</b></div>
      <div className="actions" style={{ paddingTop: 28 }}>
        {user.role === 'admin' && <Link href="/admin/settings" className="lnk">تنظیمات مدیر ←</Link>}
        <form action={logout}><button type="submit" className="lnk">خروج از حساب</button></form>
      </div>
    </section>
  );
}

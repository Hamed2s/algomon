import Link from 'next/link';
import { currentUser } from '@/lib/auth';
import { db } from '@/lib/db';
import ThemeToggle from './ThemeToggle';

const NAV = [
  { id: 'robots', href: '/robots', label: 'ربات‌ها' },
  { id: 'indicators', href: '/indicators', label: 'اندیکاتورها' },
  { id: 'tools', href: '/tools', label: 'ابزارها' },
  { id: 'community', href: '/community', label: 'خودت چیکاره‌ای؟' },
];

export default async function Header() {
  const [{ rows }, user] = await Promise.all([db().query('select catalog_id, slug, title from subgroups order by catalog_id, position'), currentUser()]);
  return (
    <header className="site-header">
      <div className="bar">
        <nav aria-label="بخش‌های سایت" className="nav">
          {NAV.map((n) => {
            const subs = rows.filter((r) => r.catalog_id === n.id);
            return (
              <div className="nv" key={n.id}>
                <Link href={n.href}>{n.label}</Link>
                {subs.length > 0 && (
                  <div className="dd">{subs.map((s) => <Link key={s.slug} href={`${n.href}?sub=${s.slug}`}>{s.title}</Link>)}</div>
                )}
              </div>
            );
          })}
        </nav>
        <Link href="/" dir="ltr" className="logo">AlgoMon</Link>
        <div className="acct">
          <ThemeToggle />
          {user ? <Link href="/panel" className="acct-link">پنل من</Link> : <Link href="/login" className="acct-link">ورود / ثبت‌نام</Link>}
        </div>
      </div>
    </header>
  );
}

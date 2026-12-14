import type { Metadata } from 'next';
import Link from 'next/link';
import 'vazirmatn/Vazirmatn-font-face.css';
import '@fontsource/unbounded/700.css';
import './globals.css';
import Header from '@/components/Header';
import Motion from '@/components/Motion';

export const metadata: Metadata = {
  title: { default: 'الگومان', template: '%s | الگومان' },
  description: 'فروشگاه ربات، اندیکاتور و ابزار معاملاتی برای متاتریدر ۵',
};

// Pages read live data (prices follow the tether rate), so nothing is frozen at build time.
export const dynamic = 'force-dynamic';

// Runs before paint: picks the theme (saved choice, else the device's) and marks that scripts are on.
const BOOT = `(function(){var r=document.documentElement,t=null;try{t=localStorage.getItem('algomon-theme')}catch(e){}
if(t!=='light'&&t!=='dark')t=window.matchMedia('(prefers-color-scheme: light)').matches?'light':'dark';
r.dataset.theme=t;r.classList.add('js');setTimeout(function(){r.classList.add('fx-on')},3000)})()`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fa" dir="rtl" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: BOOT }} /></head>
      <body>
        <div className="am">
          <Header />
          <main>{children}</main>
          <footer className="site-footer">
            <div className="bar">
              <span>نسخهٔ در حال ساخت / داده‌های نمونه</span>
              <Link href="/" dir="ltr" className="logo" style={{ fontSize: 14 }}>AlgoMon</Link>
            </div>
          </footer>
        </div>
        <Motion />
      </body>
    </html>
  );
}

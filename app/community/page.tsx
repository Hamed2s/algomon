import Link from 'next/link';

export const metadata = { title: 'خودت چیکاره‌ای؟' };

// Placeholder until this part is built; the design for it is on the design canvas.
export default function Page() {
  return (
    <section className="sec" style={{ paddingTop: 64, paddingBottom: 96 }}>
      <h1 className="h1" style={{ marginBottom: 18 }}>خودت چیکاره‌ای؟</h1>
      <p className="lead" style={{ marginBottom: 26 }}>این بخش هنوز ساخته نشده است.</p>
      <Link href="/" className="lnk">برگشت به صفحهٔ اصلی ←</Link>
    </section>
  );
}

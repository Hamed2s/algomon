import Link from 'next/link';

export default function NotFound() {
  return (
    <section className="sec" style={{ paddingTop: 64, paddingBottom: 96 }}>
      <h1 className="h1" style={{ marginBottom: 18 }}>این صفحه پیدا نشد</h1>
      <p className="lead" style={{ marginBottom: 26 }}>نشانی را دوباره ببین یا از صفحهٔ اصلی شروع کن.</p>
      <Link href="/" className="lnk">برگشت به صفحهٔ اصلی ←</Link>
    </section>
  );
}

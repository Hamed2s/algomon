'use client';
import { useRouter } from 'next/navigation';

// Changing the order keeps the other filters: each option carries its ready-made address.
export default function SortSelect({ value, options }: { value: string; options: { id: string; label: string; href: string }[] }) {
  const router = useRouter();
  return (
    <div className="sort">
      <label htmlFor="sort" className="mu small">ترتیب نمایش</label>
      <select id="sort" className="sel" value={value} onChange={(e) => { const o = options.find((x) => x.id === e.target.value); if (o) router.push(o.href, { scroll: false }); }}>
        {options.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
      </select>
    </div>
  );
}

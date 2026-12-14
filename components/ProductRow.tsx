import Link from 'next/link';
import type { Product } from '@/lib/catalog';
import { fa } from '@/lib/fa';
import Chart from './Chart';

// One line of the price board. withRank adds the technical-rank column (robots only).
export default function ProductRow({ p, index, withRank = false }: { p: Product; index: number; withRank?: boolean }) {
  return (
    <Link href={`/products/${p.slug}`} className={withRank ? 'rowr' : 'rowp'} data-chart-row data-fx={index % 2 ? '-460 0 -700 24 0 0' : '460 0 -700 -24 0 0'}>
      <Chart kind={p.chartKind} seed={p.chartSeed} height={108} />
      <div>
        <h3 className="row-name">{p.name}</h3>
        <div className="mu small">{p.feature}</div>
        {p.catalog === 'indicators' && <div className="platform">پلتفرم اجرا: {p.platform}</div>}
      </div>
      <div><div className="small">{p.groupText}</div><div className="access">{p.accessText}</div></div>
      {withRank && <div className="rank-cell">{p.rank && <><span className="mo">رتبهٔ فنی </span>{fa(p.rank)}</>}</div>}
      <div className="mu small">★ {p.ratingText}</div>
      <div className="pr"><div className="price">{p.priceText}</div><div className="mu tiny">{p.rialText}</div></div>
    </Link>
  );
}

export function ProductHead({ noun, withRank = false }: { noun: string; withRank?: boolean }) {
  return (
    <div className={(withRank ? 'rowr' : 'rowp') + ' hd'}>
      <span></span><span>{noun}</span><span>زیرگروه و دسترسی</span>{withRank && <span>رتبهٔ فنی</span>}<span>امتیاز کاربران</span><span className="pr">قیمت</span>
    </div>
  );
}

import CatalogPage, { type CatalogQuery } from '@/components/CatalogPage';

export const metadata = { title: 'اندیکاتورها' };

export default async function Page({ searchParams }: { searchParams: Promise<CatalogQuery> }) {
  return <CatalogPage id="indicators" query={await searchParams} />;
}

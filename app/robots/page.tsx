import CatalogPage, { type CatalogQuery } from '@/components/CatalogPage';

export const metadata = { title: 'ربات‌ها' };

export default async function Page({ searchParams }: { searchParams: Promise<CatalogQuery> }) {
  return <CatalogPage id="robots" query={await searchParams} />;
}

import CatalogPage, { type CatalogQuery } from '@/components/CatalogPage';

export const metadata = { title: 'ابزارها' };

export default async function Page({ searchParams }: { searchParams: Promise<CatalogQuery> }) {
  return <CatalogPage id="tools" query={await searchParams} />;
}

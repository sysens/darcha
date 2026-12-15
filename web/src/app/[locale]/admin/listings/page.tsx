import type { Listing } from '@shared';
import { ListingRows } from '@/components/admin/listings';
import { type ListProps, fetchList, readQuery, requireAdmin, titled } from '@/components/admin/server';
import { ListShell } from '@/components/admin/shell';
import { admin } from '@/i18n/admin';
import { common } from '@/i18n/common';

export const generateMetadata = titled('listings');
const STATUS = ['pending', 'active', 'rejected', 'archived', 'draft', 'all'];

export default async function Listings({ params, searchParams }: ListProps) {
  const locale = await requireAdmin(params, '/admin/listings'), t = admin[locale], c = common[locale];
  const query = await readQuery(searchParams, { status: STATUS });
  const data = await fetchList<Listing>('/admin/listings', query);
  return (
    <ListShell locale={locale} path="/admin/listings" title={t.nav.listings} query={query} data={data} search={t.listing.search}
      filters={[{ param: 'status', legend: t.list.status, values: STATUS, labels: { ...c.status, all: c.action.all } }]}><ListingRows items={data.items} /></ListShell>
  );
}

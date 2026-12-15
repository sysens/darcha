import type { AdminReport } from '@shared';
import { ReportRows } from '@/components/admin/inbox';
import { type ListProps, fetchList, readQuery, requireAdmin, titled } from '@/components/admin/server';
import { ListShell } from '@/components/admin/shell';
import { admin } from '@/i18n/admin';

export const generateMetadata = titled('reports');
const STATUS = ['open', 'resolved', 'dismissed', 'all'];

export default async function Reports({ params, searchParams }: ListProps) {
  const locale = await requireAdmin(params, '/admin/reports'), t = admin[locale];
  const query = await readQuery(searchParams, { status: STATUS });
  const data = await fetchList<AdminReport>('/admin/reports', query);
  return (
    <ListShell locale={locale} path="/admin/reports" title={t.nav.reports} query={query} data={data}
      filters={[{ param: 'status', legend: t.list.status, values: STATUS, labels: t.report.status }]}><ReportRows items={data.items} /></ListShell>
  );
}

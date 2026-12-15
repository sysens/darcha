import { LEAD_KINDS, LEAD_STATUSES, type Lead } from '@shared';
import { LeadRows } from '@/components/admin/inbox';
import { type ListProps, fetchList, readQuery, requireAdmin, titled } from '@/components/admin/server';
import { ListShell } from '@/components/admin/shell';
import { admin } from '@/i18n/admin';
import { common } from '@/i18n/common';

export const generateMetadata = titled('leads');
const STATUS = [...LEAD_STATUSES, 'all'], KIND = ['all', ...LEAD_KINDS];

export default async function Leads({ params, searchParams }: ListProps) {
  const locale = await requireAdmin(params, '/admin/leads'), t = admin[locale], c = common[locale];
  const query = await readQuery(searchParams, { status: STATUS, kind: KIND });
  const data = await fetchList<Lead>('/admin/leads', query);
  return (
    <ListShell locale={locale} path="/admin/leads" title={t.nav.leads} query={query} data={data}
      filters={[{ param: 'status', legend: t.list.status, values: STATUS, labels: { ...c.leadStatus, all: c.action.all } }, { param: 'kind', legend: t.list.kind, values: KIND, labels: t.lead.kind }]}><LeadRows items={data.items} /></ListShell>
  );
}

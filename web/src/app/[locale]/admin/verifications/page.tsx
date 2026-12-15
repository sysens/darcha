import type { Verification } from '@shared';
import { VerificationRows } from '@/components/admin/inbox';
import { type ListProps, fetchList, readQuery, requireAdmin, titled } from '@/components/admin/server';
import { ListShell } from '@/components/admin/shell';
import { admin } from '@/i18n/admin';

export const generateMetadata = titled('verifications');
const STATUS = ['pending', 'approved', 'rejected', 'all'];

export default async function Verifications({ params, searchParams }: ListProps) {
  const locale = await requireAdmin(params, '/admin/verifications'), t = admin[locale];
  const query = await readQuery(searchParams, { status: STATUS });
  const data = await fetchList<Verification>('/admin/verifications', query);
  return (
    <ListShell locale={locale} path="/admin/verifications" title={t.nav.verifications} query={query} data={data}
      filters={[{ param: 'status', legend: t.list.status, values: STATUS, labels: t.verification.status }]}><VerificationRows items={data.items} /></ListShell>
  );
}

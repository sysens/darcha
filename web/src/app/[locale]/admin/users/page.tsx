import type { AdminUser } from '@shared';
import { type ListProps, fetchList, readQuery, requireAdmin, titled } from '@/components/admin/server';
import { ListShell } from '@/components/admin/shell';
import { UserRows } from '@/components/admin/users';
import { admin } from '@/i18n/admin';

export const generateMetadata = titled('users');
const ROLE = ['all', 'user', 'agent', 'admin'];

export default async function Users({ params, searchParams }: ListProps) {
  const locale = await requireAdmin(params, '/admin/users'), t = admin[locale];
  const query = await readQuery(searchParams, { role: ROLE });
  const data = await fetchList<AdminUser>('/admin/users', query);
  return (
    <ListShell locale={locale} path="/admin/users" title={t.nav.users} query={query} data={data} search={t.user.search}
      filters={[{ param: 'role', legend: t.list.role, values: ROLE, labels: t.user.roles }]}><UserRows items={data.items} /></ListShell>
  );
}

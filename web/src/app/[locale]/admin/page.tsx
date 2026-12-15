import { ChevronRight } from 'lucide-react';
import { DailyChart } from '@/components/admin/daily-chart';
import { getStats, requireAdmin, titled } from '@/components/admin/server';
import { Link } from '@/components/link';
import { Empty, PageHead } from '@/components/ui/misc';
import { admin } from '@/i18n/admin';
import { num, price } from '@/lib/format';

export const generateMetadata = titled('overview');

export default async function Overview({ params }: { params: Promise<{ locale: string }> }) {
  const locale = await requireAdmin(params, '/admin'), t = admin[locale], s = await getStats();
  const queue = [['listings', s.pending], ['reports', s.openReports], ['verifications', s.pendingVerifications], ['leads', s.newLeads]] as const;
  const totals = [[t.totals.active, num(s.active)], [t.totals.users, num(s.users)], [t.totals.agents, num(s.agents)], [t.totals.revenue, price(s.revenue30d, 'uzs', locale)]];
  return (
    <>
      <PageHead title={t.nav.overview} />
      <div className="grid grid-cols-[minmax(0,1fr)] gap-x-12 gap-y-10 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <section>
          <h2 className="mb-3 text-xl">{t.queue.title}</h2>
          {queue.some(([, n]) => n > 0) ? (
            <ul className="border-t">
              {queue.map(([k, n]) => (
                <li key={k} className="border-b">
                  <Link href={`/admin/${k}`} className="group flex items-center gap-4 py-4">
                    <span className="min-w-0 flex-1"><span className={`block font-medium group-hover:text-anor-ink ${n ? '' : 'text-ink-3'}`}>{t.queue[k].title}</span>{n > 0 && <span className="block text-sm text-ink-3">{t.queue[k].hint}</span>}</span>
                    <span className={n ? 'font-semibold' : 'text-ink-3'}>{n ? num(n) : t.queue.none}</span>
                    <ChevronRight size={20} strokeWidth={1.75} aria-hidden className="shrink-0 text-ink-3" />
                  </Link>
                </li>
              ))}
            </ul>
          ) : <Empty title={t.queue.clear} hint={t.queue.clearHint} />}
        </section>
        <section>
          <h2 className="mb-3 text-xl">{t.totals.title}</h2>
          <dl className="border-t">{totals.map(([name, value]) => <div key={name} className="flex justify-between gap-4 border-b py-3"><dt className="text-ink-2">{name}</dt><dd className="text-right font-medium">{value}</dd></div>)}</dl>
        </section>
      </div>
      <section className="mt-12"><h2 className="mb-5 text-xl">{t.chart.title}</h2><DailyChart daily={s.daily} /></section>
    </>
  );
}

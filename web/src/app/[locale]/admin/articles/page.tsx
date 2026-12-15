import { Plus } from 'lucide-react';
import type { AdminArticle } from '@/components/admin/logic';
import { type ListProps, fetchList, readQuery, requireAdmin, titled } from '@/components/admin/server';
import { Link } from '@/components/link';
import { ButtonLink } from '@/components/ui/button';
import { Badge, Empty, PageHead, Pagination } from '@/components/ui/misc';
import { admin } from '@/i18n/admin';
import { thumb } from '@/lib/api';
import { date } from '@/lib/format';

export const generateMetadata = titled('articles');

export default async function Articles({ params, searchParams }: ListProps) {
  const locale = await requireAdmin(params, '/admin/articles'), t = admin[locale].article;
  const { page } = await readQuery(searchParams, {});
  const data = await fetchList<AdminArticle>('/admin/articles', { page });
  const add = <ButtonLink href="/admin/articles/new"><Plus size={20} strokeWidth={1.75} aria-hidden />{t.add}</ButtonLink>;
  return (
    <>
      <PageHead title={admin[locale].nav.articles}>{data.total > 0 && add}</PageHead>
      {data.total ? (
        <ul className="border-t">
          {data.items.map((a) => (
            <li key={a.id} className="group relative grid grid-cols-[5.5rem_minmax(0,1fr)] items-center gap-x-4 gap-y-1 border-b py-3 md:grid-cols-[5.5rem_minmax(0,1fr)_auto] md:gap-x-6">
              {a.cover ? <img src={thumb(a.cover)} alt="" loading="lazy" className="aspect-[4/3] w-full rounded-pane object-cover" /> : <span className="aspect-[4/3] rounded-pane bg-sunken" />}
              <div className="min-w-0"><h2 className="line-clamp-2 font-sans text-base font-medium tracking-normal"><Link href={`/admin/articles/${a.id}`} className="after:absolute after:inset-0 group-hover:text-anor-ink">{a.title[locale]}</Link></h2><p className="text-sm text-ink-3">{t.category[a.category]}</p></div>
              <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-ink-3 max-md:col-start-2">{a.publishedAt && date(a.publishedAt, locale)}<Badge tone={a.published ? 'ok' : 'neutral'}>{a.published ? t.live : t.draft}</Badge></p>
            </li>
          ))}
        </ul>
      ) : <Empty title={t.none} hint={t.noneHint}>{add}</Empty>}
      <Pagination page={data.page} limit={data.limit} total={data.total} to={(n) => `/admin/articles?page=${n}`} locale={locale} />
    </>
  );
}

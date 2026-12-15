import { Search } from 'lucide-react';
import Form from 'next/form';
import { redirect } from 'next/navigation';
import type { ReactNode } from 'react';
import type { Locale, Page } from '@shared';
import { href } from '@/i18n';
import { admin } from '@/i18n/admin';
import { common } from '@/i18n/common';
import { num } from '@/lib/format';
import { Link } from '../link';
import { Button, ButtonLink } from '../ui/button';
import { Input } from '../ui/field';
import { Empty, PageHead, Pagination } from '../ui/misc';
import { link, type Query } from './logic';

type Filter = { param: string; legend: string; values: readonly string[]; labels: Record<string, string> };

/** Ro'yxat sahifalarining umumiy qismi: sarlavha, qidiruv, filtrlar, bo'sh holat, sahifalash. Hammasi URL'da. */
export function ListShell({ locale, path, title, query, data, filters, search, children }: {
  locale: Locale; path: string; title: string; query: Query; data: Page<unknown>; filters: Filter[]; search?: string; children: ReactNode;
}) {
  const t = admin[locale].list;
  const to = (patch: Query) => link(path, { ...query, page: undefined, ...patch });
  // Oxirgi sahifadagi so'nggi qator hal qilinsa, bo'sh sahifada qolib ketmaymiz.
  if (!data.items.length && data.page > 1) redirect(href(locale, to({})));
  return (
    <>
      <PageHead title={title}>
        {search && (
          <Form action={href(locale, path)} role="search" className="flex w-full items-end gap-2 sm:w-auto">
            {filters.map((f) => <input key={f.param} type="hidden" name={f.param} value={String(query[f.param])} />)}
            <Input key={String(query.q ?? '')} type="search" name="q" label={search} defaultValue={query.q} maxLength={100} className="min-w-0 flex-1 sm:w-80" />
            <Button type="submit" kind="secondary"><Search size={20} strokeWidth={1.75} aria-hidden />{t.find}</Button>
          </Form>
        )}
      </PageHead>
      <div className="mb-4 grid gap-1">
        {filters.map((f) => (
          <nav key={f.param} aria-label={f.legend} className="-mx-3 flex flex-wrap gap-x-1">
            {f.values.map((v) => {
              const on = query[f.param] === v;
              return <Link key={v} href={to({ [f.param]: v })} aria-current={on ? 'true' : undefined} className={`inline-flex min-h-11 items-center rounded-control px-3 font-medium transition-colors duration-150 ${on ? 'bg-anor-soft text-anor-ink' : 'text-ink-2 hover:bg-sunken hover:text-ink'}`}>{f.labels[v]}</Link>;
            })}
          </nav>
        ))}
      </div>
      {data.items.length ? (
        <>
          <p className="mb-2 text-sm text-ink-3">{t.total(num(data.total))}</p>
          <ul className="border-t">{children}</ul>
          <Pagination page={data.page} limit={data.limit} total={data.total} to={(page) => to({ page })} locale={locale} />
        </>
      ) : query.q
        ? <Empty title={t.notFound} hint={t.notFoundHint}><ButtonLink href={to({ q: undefined })} kind="outline">{common[locale].action.reset}</ButtonLink></Empty>
        : <Empty title={t.empty} hint={t.emptyHint}><ButtonLink href="/admin" kind="outline">{t.toQueue}</ButtonLink></Empty>}
    </>
  );
}

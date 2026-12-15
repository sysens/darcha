import Form from 'next/form';
import { Suspense } from 'react';
import type { AgentProfile, Page } from '@shared';
import { localeOf, pageMeta, type Params, type Search } from '@/components/content/page';
import { Link } from '@/components/link';
import { Button, ButtonLink } from '@/components/ui/button';
import { Input, Select } from '@/components/ui/field';
import { Avatar, Badge, Empty, PageHead, Pagination, Rating, Skeleton } from '@/components/ui/misc';
import { href, type Locale } from '@/i18n';
import { common } from '@/i18n/common';
import { agents } from '@/i18n/content';
import { home } from '@/i18n/home';
import { getGeo, papi } from '@/lib/server';

const SORTS = ['rating', 'reviews'] as const;

export async function generateMetadata({ params }: { params: Params }) {
  const locale = await localeOf(params);
  return pageMeta(locale, '/agents', agents[locale]);
}

export default async function AgentsPage({ params, searchParams }: { params: Params; searchParams: Search }) {
  const locale = await localeOf(params), t = agents[locale], raw = await searchParams, geo = await getGeo();
  const one = (k: string) => (typeof raw[k] === 'string' ? raw[k].trim() : ''), page = Number(one('page'));
  // Shakl bo'sh maydonlarni ham yuboradi (?q=&region=), API esa ularni xato deb biladi.
  const region = geo.find((r) => String(r.id) === one('region')), sort = SORTS.find((x) => x === one('sort'));
  const q = new URLSearchParams({ ...(one('q') && { q: one('q').slice(0, 100) }), ...(region && { region: String(region.id) }), ...(sort && { sort }) });
  return (
    <div className="wrap py-10 md:py-14">
      <PageHead title={t.title} lead={t.lead} />
      <Form key={q.toString()} action={href(locale, '/agents')} role="search" className="grid items-end gap-4 sm:grid-cols-2 lg:grid-cols-[2fr_1.4fr_1.2fr_auto]">
        <Input label={t.name} name="q" type="search" maxLength={100} defaultValue={q.get('q') ?? ''} />
        <Select label={t.region} name="region" defaultValue={region?.id ?? ''}><option value="">{t.anyRegion}</option>{geo.map((r) => <option key={r.id} value={r.id}>{r.name[locale]}</option>)}</Select>
        <Select label={t.sort} name="sort" defaultValue={sort ?? 'rating'}>{SORTS.map((x) => <option key={x} value={x}>{t.by[x]}</option>)}</Select>
        <Button type="submit">{t.find}</Button>
      </Form>
      <Suspense key={`${q}&${page}`} fallback={<div className="mt-14 grid gap-3">{[1, 2, 3, 4, 5].map((n) => <Skeleton key={n} className="h-20" />)}</div>}>
        <List locale={locale} query={q.toString()} page={Number.isInteger(page) && page > 0 && page <= 1000 ? page : 1} />
      </Suspense>
    </div>
  );
}

async function List({ locale, query, page }: { locale: Locale; query: string; page: number }) {
  const t = agents[locale], [data, geo] = await Promise.all([papi<Page<AgentProfile>>(`/agents?${query}&page=${page}`, 60), getGeo()]);
  const where = (ids: number[]) => {
    const names = ids.map((id) => geo.find((r) => r.id === id)?.name[locale]).filter(Boolean);
    return names.length > 2 ? t.moreRegions(names.slice(0, 2).join(', '), names.length - 2) : names.join(', ');
  };
  if (!data.items.length) return <div className="mt-8"><Empty title={t.empty} hint={t.emptyHint}><ButtonLink href="/agents" kind="outline">{t.reset}</ButtonLink></Empty></div>;
  return (
    <>
      <p role="status" className="mt-8 text-ink-2">{t.found(data.total)}</p>
      <ul className="mt-4 border-t">
        {data.items.map((a) => (
          <li key={a.id} className="border-b">
            <Link href={`/agents/${a.id}`} className="group grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-4 gap-y-1 py-4 sm:grid-cols-[auto_minmax(0,1fr)_auto]">
              <Avatar src={a.avatar} name={a.name} size={56} />
              <span className="grid min-w-0 gap-0.5">
                <span className="flex flex-wrap items-center gap-x-2.5 gap-y-1"><b className="text-lg font-medium group-hover:text-anor-ink">{a.name}</b>{a.verified && <Badge tone="ok">{common[locale].verified}</Badge>}</span>
                {a.regionIds.length > 0 && <span className="text-sm text-ink-2">{where(a.regionIds)}</span>}
              </span>
              <span className="col-start-2 flex flex-wrap items-center gap-x-4 text-sm sm:col-start-3 sm:grid sm:justify-items-end sm:gap-0.5">
                {a.rating == null ? <span className="text-ink-3">{t.noReviews}</span> : <Rating value={a.rating} count={a.reviewCount} />}
                <span className="text-ink-2">{home[locale].listings(a.activeListings)}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <Pagination page={page} limit={data.limit} total={data.total} to={(n) => `/agents?${query && `${query}&`}page=${n}`} locale={locale} />
    </>
  );
}

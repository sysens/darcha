import { Suspense } from 'react';
import { ARTICLE_CATEGORIES, type ArticleCard, type ArticleCategory, type Page } from '@shared';
import { ArticleMeta, ArticleRow } from '@/components/content/article-row';
import { localeOf, pageMeta, type Params, type Search } from '@/components/content/page';
import { Link } from '@/components/link';
import { ButtonLink } from '@/components/ui/button';
import { Empty, PageHead, Pagination, Skeleton } from '@/components/ui/misc';
import type { Locale } from '@/i18n';
import { common } from '@/i18n/common';
import { news } from '@/i18n/content';
import { home } from '@/i18n/home';
import { papi } from '@/lib/server';

const to = (category?: ArticleCategory, page = 1) => {
  const q = new URLSearchParams({ ...(category && { category }), ...(page > 1 && { page: String(page) }) }).toString();
  return `/news${q && `?${q}`}`;
};
async function read(searchParams: Search) {
  const q = await searchParams, page = Number(q.page);
  return { category: ARTICLE_CATEGORIES.find((c) => c === q.category), page: Number.isInteger(page) && page > 0 && page <= 1000 ? page : 1 };
}

export async function generateMetadata({ params, searchParams }: { params: Params; searchParams: Search }) {
  const locale = await localeOf(params), t = news[locale], { category, page } = await read(searchParams);
  return pageMeta(locale, to(category, page), { title: category ? `${t.category[category]}: ${t.title}` : t.title, description: t.description });
}

export default async function NewsPage({ params, searchParams }: { params: Params; searchParams: Search }) {
  const locale = await localeOf(params), t = news[locale], { category, page } = await read(searchParams);
  const tab = (c: ArticleCategory | undefined, label: string) => <li key={label}><Link href={to(c)} aria-current={c === category ? 'page' : undefined} className={`flex min-h-11 shrink-0 items-center rounded-control px-3.5 font-medium transition-colors duration-150 ${c === category ? 'bg-anor-soft text-anor-ink' : 'text-ink-2 hover:bg-soft hover:text-ink'}`}>{label}</Link></li>;
  return (
    <div className="wrap py-10 md:py-14">
      <PageHead title={t.title} lead={t.lead} />
      <nav aria-label={t.filter}><ul className="-mx-4 flex gap-1 overflow-x-auto px-4 py-1 md:mx-0 md:flex-wrap md:px-0">{tab(undefined, common[locale].action.all)}{ARTICLE_CATEGORIES.map((c) => tab(c, t.category[c]))}</ul></nav>
      <Suspense key={to(category, page)} fallback={<ListSkeleton />}><List {...{ locale, category, page }} /></Suspense>
    </div>
  );
}

async function List({ locale, category, page }: { locale: Locale; category?: ArticleCategory; page: number }) {
  const t = news[locale], data = await papi<Page<ArticleCard>>(`/articles?limit=12&page=${page}${category ? `&category=${category}` : ''}`, 60);
  if (!data.items.length) return <div className="mt-8"><Empty title={t.empty} hint={t.emptyHint}><ButtonLink href="/news" kind="outline">{home[locale].newsAll}</ButtonLink></Empty></div>;
  const first = page === 1 ? data.items[0] : undefined, rest = first ? data.items.slice(1) : data.items;
  return (
    <>
      {first && (
        <article className="group relative mt-8 grid items-center gap-x-10 gap-y-5 md:grid-cols-[1.2fr_1fr]">
          {first.cover && <img src={first.cover} alt="" className="aspect-[4/3] w-full rounded-frame object-cover md:aspect-[3/2]" />}
          <div className="grid gap-3"><h2 className="text-2xl md:text-4xl"><Link href={`/news/${first.slug}`} className="after:absolute after:inset-0 group-hover:text-anor-ink">{first.title[locale]}</Link></h2><p className="max-w-prose text-lg text-ink-2">{first.summary[locale]}</p><ArticleMeta a={first} locale={locale} /></div>
        </article>
      )}
      {rest.length > 0 && <ul className="mt-10 border-t">{rest.map((a) => <ArticleRow key={a.id} a={a} locale={locale} />)}</ul>}
      <Pagination page={page} limit={data.limit} total={data.total} to={(n) => to(category, n)} locale={locale} />
    </>
  );
}

const ListSkeleton = () => <div className="mt-8 grid gap-6"><div className="grid gap-x-10 gap-y-5 md:grid-cols-[1.2fr_1fr]"><Skeleton className="aspect-[3/2]" /><Skeleton className="h-40 self-center" /></div>{[1, 2, 3].map((n) => <Skeleton key={n} className="h-28" />)}</div>;

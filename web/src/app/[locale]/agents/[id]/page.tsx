import { ChevronLeft } from 'lucide-react';
import { notFound } from 'next/navigation';
import { cache, Suspense } from 'react';
import type { AgentProfile, ListingCard, Page, Review } from '@shared';
import { localeOf, pageMeta, type Params, type Search } from '@/components/content/page';
import { ReviewForm } from '@/components/content/review-form';
import { Link } from '@/components/link';
import { ListingGrid } from '@/components/listing-card';
import { ButtonLink } from '@/components/ui/button';
import { Avatar, Badge, Empty, Pagination, Rating, Skeleton } from '@/components/ui/misc';
import type { Locale } from '@/i18n';
import { common } from '@/i18n/common';
import { agents } from '@/i18n/content';
import { home } from '@/i18n/home';
import { date } from '@/lib/format';
import { getGeo, getMe, sapi } from '@/lib/server';

type Props = { params: Params<{ id: string }>; searchParams: Search };
const load = cache((id: string) => (/^\d{1,15}$/.test(id) ? sapi<AgentProfile>(`/agents/${id}`) : notFound()));

export async function generateMetadata({ params }: Props) {
  const locale = await localeOf(params), a = await load((await params).id), t = agents[locale];
  return pageMeta(locale, `/agents/${a.id}`, { title: a.name, description: a.about?.slice(0, 160) || t.profileDescription(a.name) });
}

export default async function AgentPage({ params, searchParams }: Props) {
  const locale = await localeOf(params), t = agents[locale], c = common[locale], [a, geo, sp] = await Promise.all([load((await params).id), getGeo(), searchParams]);
  const at = (k: string) => { const n = Number(sp[k]); return Number.isInteger(n) && n > 0 && n <= 1000 ? n : 1; };
  const page = at('page'), reviews = at('reviews'), to = (p: number, r: number, hash: string) => `/agents/${a.id}?page=${p}&reviews=${r}#${hash}`;
  const regions = a.regionIds.map((id) => geo.find((r) => r.id === id)?.name[locale]).filter(Boolean).join(', ');
  return (
    <div className="wrap py-8 md:py-12">
      <Link href="/agents" className="-ml-1 inline-flex min-h-11 items-center gap-1 font-medium text-ink-2 hover:text-anor-ink"><ChevronLeft size={20} strokeWidth={1.75} aria-hidden />{home[locale].agentsAll}</Link>
      <header className="mt-4 grid gap-5 sm:grid-cols-[auto_minmax(0,1fr)] sm:gap-7">
        <Avatar src={a.avatar} name={a.name} size={96} />
        <div className="grid justify-items-start gap-3">
          <h1 className="text-3xl wrap-anywhere md:text-4xl">{a.name}</h1>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            {a.role === 'agent' && <Badge>{c.agent}</Badge>}{a.verified && <Badge tone="ok">{c.verified}</Badge>}
            {a.rating == null ? <span className="text-ink-3">{t.noReviews}</span> : <a href="#reviews" className="inline-flex min-h-11 items-center hover:text-anor-ink"><Rating value={a.rating} count={a.reviewCount} /></a>}
            <span className="text-ink-2">{t.joined(date(a.since, locale))}</span>
          </div>
          {regions && <p className="text-ink-2">{regions}</p>}
          {a.about && <p className="max-w-prose whitespace-pre-line wrap-anywhere">{a.about}</p>}
        </div>
      </header>

      <section id="listings" className="mt-14 scroll-mt-20">
        <h2 className="mb-6 text-3xl">{t.listings}</h2>
        <Suspense key={page} fallback={<div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">{[1, 2, 3, 4].map((n) => <Skeleton key={n} className="aspect-[4/5]" />)}</div>}>
          <Listings id={a.id} page={page} locale={locale} to={(n) => to(n, reviews, 'listings')} />
        </Suspense>
      </section>
      <section id="reviews" className="mt-16 scroll-mt-20">
        <h2 className="mb-6 text-3xl">{t.reviews}</h2>
        <Suspense key={reviews} fallback={<div className="grid gap-4">{[1, 2, 3].map((n) => <Skeleton key={n} className="h-24" />)}</div>}>
          <Reviews id={a.id} page={reviews} locale={locale} to={(n) => to(page, n, 'reviews')} />
        </Suspense>
      </section>
    </div>
  );
}

type Part = { id: number; page: number; locale: Locale; to: (n: number) => string };

async function Listings({ id, page, locale, to }: Part) {
  const t = agents[locale], data = await sapi<Page<ListingCard>>(`/listings?seller=${id}&limit=12&page=${page}`);
  if (!data.items.length) return <Empty title={t.noListings} hint={t.noListingsHint}><ButtonLink href="/search" kind="outline">{common[locale].error.toSearch}</ButtonLink></Empty>;
  return <><ListingGrid items={data.items} /><Pagination page={page} limit={data.limit} total={data.total} to={to} locale={locale} /></>;
}

async function Reviews({ id, page, locale, to }: Part) {
  const t = agents[locale], [data, me] = await Promise.all([sapi<Page<Review>>(`/agents/${id}/reviews?limit=60&page=${page}`), getMe()]);
  // shortcut: o'z sharhingiz shu sahifadagi 60 tadan qidiriladi; sotuvchida bundan ko'p sharh yig'ilsa, API'ga "mening sharhim" maydoni kerak.
  const mine = data.items.find((r) => r.author.id === me?.id) ?? null;
  return (
    <div className="grid gap-x-16 gap-y-8 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
      <div className="max-lg:order-2">
        {!data.items.length && <p className="max-w-prose text-ink-2">{me?.id === id ? t.noReviews : t.noReviewsHint}</p>}
        {data.items.length > 0 && (
          <ul className="border-t">
            {data.items.map((r) => (
              <li key={r.id} className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1 border-b py-5">
                <Avatar src={r.author.avatar} name={r.author.name} />
                <div className="grid gap-1.5">
                  <p className="flex flex-wrap items-center gap-x-3"><b className="font-medium wrap-anywhere">{r.author.name}</b><Rating value={r.rating} /><time dateTime={r.createdAt} className="text-sm text-ink-3">{date(r.createdAt, locale)}</time></p>
                  {r.body && <p className="max-w-prose whitespace-pre-line wrap-anywhere">{r.body}</p>}
                </div>
              </li>
            ))}
          </ul>
        )}
        <Pagination page={page} limit={data.limit} total={data.total} to={to} locale={locale} />
      </div>
      <ReviewForm key={mine?.id} agentId={id} mine={mine} />
    </div>
  );
}

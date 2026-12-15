import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import type { ListingCard as Card, ListingQuery, Page } from '@shared';
import { alternates } from '@/components/content/page';
import { ListingCard, ListingGrid } from '@/components/listing-card';
import { activeFilters, change, type FilterKey, homesPath, parseView, searchPath } from '@/components/search/logic';
import { NoResults } from '@/components/search/no-results';
import { SearchShell } from '@/components/search/search-shell';
import { ButtonLink } from '@/components/ui/button';
import { Empty, Pagination } from '@/components/ui/misc';
import { href, isLocale, type Locale } from '@/i18n';
import { search } from '@/i18n/search';
import { ApiFail } from '@/lib/api';
import { parseQuery, toQuery } from '@/lib/search';
import { getGeo, papi, sapi } from '@/lib/server';

type Props = { params: Promise<{ locale: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

async function describe(q: ListingQuery, locale: Locale) {
  const region = (await getGeo()).find((r) => r.id === q.region), district = region?.districts.find((d) => d.id === q.district);
  return { region, district, title: search[locale].heading({ deal: q.deal, type: q.type, place: (district ?? region)?.name[locale] }) };
}

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const [{ locale }, sp] = await Promise.all([params, searchParams]);
  if (!isLocale(locale)) return {};
  const q = parseQuery(sp), { region, district, title } = await describe(q, locale);
  // Joy, bitim va tur bo'yicha qidiruvning alohida sahifasi bor (/homes). Boshqa filtrlar son-sanoqsiz nusxa beradi, ular indekslanmaydi.
  const { region: _r, district: _d, deal, type, ...other } = q;
  if (!Object.keys(q).length) return { title, alternates: alternates(locale, '/search') };
  return Object.keys(other).length ? { title, robots: { index: false, follow: true } } : { title, alternates: { canonical: href(locale, homesPath({ region, district, deal, type })) } };
}

/** Har bir filtrsiz nechta e'lon chiqishini sanab, eng ko'p e'lonni to'sib turganini topadi. Bitim turi taklif qilinmaydi: uy oladigan odamga ijara kerak emas. */
async function mostRestrictive(q: ListingQuery): Promise<{ key: FilterKey; total: number } | null> {
  const tried = await Promise.all(activeFilters(q).filter((f) => f.key !== 'deal').map(async (f) => ({
    key: f.key, total: (await papi<Page<Card>>(`/listings?${toQuery({ ...change(q, f.patch), limit: 1 })}`, 60)).total,
  })));
  return tried.filter((f) => f.total > 0).sort((a, b) => b.total - a.total)[0] ?? null;
}

export default async function SearchPage({ params, searchParams }: Props) {
  const [{ locale }, sp] = await Promise.all([params, searchParams]);
  if (!isLocale(locale)) notFound();
  const q = parseQuery(sp), view = parseView(sp.view), t = search[locale];
  const [found, { title }] = await Promise.all([
    sapi<Page<Card>>(`/listings?${toQuery(q)}`).catch((e: unknown) => {
      if (e instanceof ApiFail && e.status === 422) redirect(href(locale, searchPath({}, view))); // API qabul qilmaydigan qiymat: days=9999, region=1.5
      throw e;
    }),
    describe(q, locale),
  ]);
  const { items, total, page, limit } = found;
  return (
    <SearchShell query={q} view={view} total={total} title={title}>
      {items.length > 0 ? (
        <>
          <h2 className="sr-only">{t.results}</h2>
          {view === 'grid' ? <ListingGrid items={items} /> : <div className="border-t">{items.map((l) => <div key={l.id} data-id={l.id}><ListingCard l={l} layout="row" /></div>)}</div>}
          <Pagination page={page} limit={limit} total={total} locale={locale} to={(n) => searchPath({ ...q, page: n }, view)} />
        </>
      ) : total > 0 ? <Empty title={t.empty.past} hint={t.empty.pastHint}><ButtonLink href={searchPath({ ...q, page: undefined }, view)}>{t.empty.first}</ButtonLink></Empty>
        : <NoResults q={q} view={view} best={await mostRestrictive(q)} />}
    </SearchShell>
  );
}

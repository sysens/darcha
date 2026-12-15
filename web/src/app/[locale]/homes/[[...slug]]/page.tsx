import { ChevronLeft, Map as MapIcon } from 'lucide-react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import { DEALS, type ListingCard, type ListingQuery, type Page, PROPERTY_TYPES } from '@shared';
import { alternates } from '@/components/content/page';
import { Link } from '@/components/link';
import { ListingGrid } from '@/components/listing-card';
import { homesPath, parseHomes, searchPath } from '@/components/search/logic';
import { ButtonLink } from '@/components/ui/button';
import { Empty } from '@/components/ui/misc';
import { isLocale, type Locale } from '@/i18n';
import { common } from '@/i18n/common';
import { search } from '@/i18n/search';
import { num } from '@/lib/format';
import { toQuery } from '@/lib/search';
import { getGeo, papi, sapi } from '@/lib/server';

type Props = { params: Promise<{ locale: string; slug?: string[] }> };
const query = (p: { region?: { id: number }; district?: { id: number }; deal?: ListingQuery['deal']; type?: ListingQuery['type'] }): ListingQuery => ({ region: p.region?.id, district: p.district?.id, deal: p.deal, type: p.type });
const count = async (q: ListingQuery) => (await papi<Page<ListingCard>>(`/listings?${toQuery({ ...q, limit: 1 })}`)).total;

/** generateMetadata va sahifa bitta natijani bo'lishadi; kalit — satr, chunki har chaqiruvda massiv yangi. */
const load = cache(async (locale: Locale, slug: string) => {
  const geo = await getGeo(), at = parseHomes(slug ? slug.split('/') : [], geo) ?? notFound();
  const q = query(at), place = at.district ?? at.region;
  const found = await sapi<Page<ListingCard>>(`/listings?${toQuery({ ...q, limit: 12 })}`);
  return { geo, at, q, place, found, heading: search[locale].heading({ ...at, place: place?.name[locale] }) };
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug = [] } = await params;
  if (!isLocale(locale)) return {};
  const { at, heading, found } = await load(locale, slug.join('/'));
  // Bo'sh sahifa qidiruv tizimiga kerak emas, lekin undagi havolalar kerak.
  return { title: heading, description: search[locale].homes.description(heading, found.total), alternates: alternates(locale, homesPath(at)), robots: found.total ? undefined : { index: false, follow: true } };
}

const Links = ({ title, items }: { title: string; items: { to: string; name: string; n?: number }[] }) => items.length > 0 && (
  <section>
    <h2 className="mb-3 text-2xl">{title}</h2>
    <ul className="grid gap-x-10 border-t sm:grid-cols-2 lg:grid-cols-3">{items.map((x) => <li key={x.to} className="border-b"><Link href={x.to} className="flex min-h-12 items-center justify-between gap-4 py-2.5 hover:text-anor-ink">{x.name}{x.n !== undefined && <span className="text-sm text-ink-3">{num(x.n)}</span>}</Link></li>)}</ul>
  </section>
);

export default async function HomesPage({ params }: Props) {
  const { locale, slug = [] } = await params;
  if (!isLocale(locale)) notFound();
  const { geo, at, q, place, found, heading } = await load(locale, slug.join('/'));
  const t = search[locale], c = common[locale], { region, district, deal, type } = at;
  const [counts, byDeal, byType] = await Promise.all([
    papi<{ byDistrict: Record<string, number>; byRegion: Record<string, number> }>('/listings/counts'),
    Promise.all(DEALS.map(async (d) => ({ to: homesPath({ ...at, deal: d }), name: c.deal[d], n: await count({ ...q, deal: d }), on: d === deal }))),
    Promise.all(PROPERTY_TYPES.map(async (x) => ({ to: homesPath({ ...at, type: x }), name: c.type[x], n: await count({ ...q, type: x }), on: x === type }))),
  ]);
  // API hududlar sonini bitim va turga ajratmaydi, shuning uchun ular tanlangan bo'lsa, son yozilmaydi.
  const n = (total = 0) => (deal || type ? undefined : total);
  const districts = region ? region.districts.filter((d) => d.id !== district?.id && counts.byDistrict[d.id]).map((d) => ({ d, to: homesPath({ region, district: d, deal, type }), name: d.name[locale], n: n(counts.byDistrict[d.id]) })) : [];
  if (district) districts.sort((a, b) => far(a.d, district) - far(b.d, district));
  const regions = geo.filter((r) => r.id !== region?.id && counts.byRegion[r.id]).map((r) => ({ to: homesPath({ region: r, deal, type }), name: r.name[locale], n: n(counts.byRegion[r.id]) }));
  const up = district ? { region } : region ? {} : null;
  return (
    <div className="wrap py-8 md:py-12">
      {up && <Link href={homesPath({ ...up, deal, type })} className="-ml-1 mb-3 inline-flex min-h-11 items-center gap-1 font-medium text-ink-2 hover:text-anor-ink"><ChevronLeft size={20} strokeWidth={1.75} aria-hidden />{district ? region!.name[locale] : t.anyRegion}</Link>}
      <h1 className="max-w-[24ch] text-4xl md:text-5xl">{heading}</h1>
      <p className="mt-4 max-w-prose text-lg text-ink-2">{t.homes.lead(found.total)}</p>
      {found.total > 0 ? (
        <>
          <div className="mt-6 flex flex-wrap gap-3"><ButtonLink href={searchPath(q)}>{t.homes.all(found.total)}</ButtonLink><ButtonLink href={searchPath(q, 'map')} kind="outline"><MapIcon size={20} strokeWidth={1.75} aria-hidden />{t.homes.map}</ButtonLink></div>
          <section className="mt-10"><h2 className="sr-only">{t.results}</h2><ListingGrid items={found.items} /></section>
        </>
      ) : <div className="mt-8"><Empty title={t.empty.title}><ButtonLink href="/post">{c.nav.post}</ButtonLink><ButtonLink href="/search" kind="outline">{c.error.toSearch}</ButtonLink></Empty></div>}
      <div className="mt-16 grid gap-12">
        <Links title={t.homes.kinds} items={[...byDeal, ...byType].filter((x) => x.n > 0 && !x.on)} />
        <Links title={district ? t.homes.nearby : t.homes.districts(place?.name[locale] ?? '')} items={district ? districts.slice(0, 9) : districts} />
        <Links title={t.homes.regions} items={regions} />
      </div>
    </div>
  );
}
type Point = { lat: number; lng: number };
/** Faqat tartiblash uchun: O'zbekiston kengligida 1° uzunlik 1° kenglikdan taxminan to'rtdan bir qisqa. */
const far = (a: Point, b: Point) => (a.lat - b.lat) ** 2 + ((a.lng - b.lng) * 0.75) ** 2;

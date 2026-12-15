import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { cache, Suspense } from 'react';
import type { Listing, ListingCard as Card, ListingStatus } from '@shared';
import { alternates } from '@/components/content/page';
import { FavoriteButton } from '@/components/favorite-button';
import { Link } from '@/components/link';
import { ListingGrid } from '@/components/listing-card';
import { ReportButton, ShareButton } from '@/components/listing/actions';
import { ContactButtons, ListingFrame } from '@/components/listing/contact';
import { Gallery } from '@/components/listing/gallery';
import { PlaceMap } from '@/components/listing/place-map';
import { homesPath, searchPath } from '@/components/search/logic';
import { ButtonLink } from '@/components/ui/button';
import { Avatar, Badge, Rating, Skeleton, type Tone } from '@/components/ui/misc';
import { href, isLocale, type Locale } from '@/i18n';
import { common } from '@/i18n/common';
import { listing } from '@/i18n/listing';
import { date, num, price } from '@/lib/format';
import { monthlyPayment } from '@/lib/mortgage';
import { getGeo, getMe, papi, sapi } from '@/lib/server';
import { lines } from '@/lib/text';

type Props = { params: Promise<{ locale: string; id: string }> };
const load = cache((id: string) => (/^\d{1,15}$/.test(id) ? sapi<Listing>(`/listings/${id}`) : notFound()));
const TONE: Record<ListingStatus, Tone> = { draft: 'neutral', pending: 'lit', active: 'ok', rejected: 'err', archived: 'neutral' };
const MORTGAGE = { down: 30, years: 15, rate: 18 }; // listing.monthly.note matni va /mortgage sahifasining standarti bilan bir xil

async function placeOf(l: Listing, locale: Locale) {
  const region = (await getGeo()).find((r) => r.id === l.regionId), district = region?.districts.find((d) => d.id === l.districtId);
  return { region, district, name: [district?.name[locale], region?.name[locale]].filter(Boolean).join(', ') };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, id } = await params;
  if (!isLocale(locale)) return {};
  const l = await load(id), place = await placeOf(l, locale);
  const title = `${l.title}, ${price(l.price, l.currency, locale, l.deal)}`;
  const description = [place.name, l.description.replace(/\s+/g, ' ').trim()].filter(Boolean).join('. ').slice(0, 160);
  return {
    title, description, alternates: alternates(locale, `/listing/${l.id}`), robots: l.status === 'active' ? undefined : { index: false },
    openGraph: { siteName: 'Darcha', type: 'website', locale, title, description, url: href(locale, `/listing/${l.id}`), images: l.photos.slice(0, 1) },
  };
}

function jsonLd(l: Listing, locale: Locale, { region, district }: Awaited<ReturnType<typeof placeOf>>) {
  const at = (path: string) => new URL(path, process.env.PUBLIC_URL ?? 'http://localhost:3000').href;
  return JSON.stringify({
    '@context': 'https://schema.org', '@type': 'RealEstateListing', name: l.title, description: l.description || undefined, url: at(href(locale, `/listing/${l.id}`)), datePosted: l.publishedAt ?? undefined, image: l.photos.map(at),
    offers: { '@type': 'Offer', price: l.price, priceCurrency: l.currency.toUpperCase(), availability: 'https://schema.org/InStock', businessFunction: `http://purl.org/goodrelations/v1#${l.deal === 'sale' ? 'Sell' : 'LeaseOut'}` },
    about: {
      '@type': { apartment: 'Apartment', house: 'House', land: 'Place', commercial: 'Place' }[l.type], numberOfRooms: l.rooms ?? undefined, floorSize: l.area ? { '@type': 'QuantitativeValue', value: l.area, unitCode: 'MTK' } : undefined,
      address: { '@type': 'PostalAddress', addressCountry: 'UZ', addressRegion: region?.name[locale], addressLocality: district?.name[locale], streetAddress: l.address ?? undefined },
      geo: l.lat != null && l.lng != null ? { '@type': 'GeoCoordinates', latitude: l.lat, longitude: l.lng } : undefined,
    },
  }).replaceAll('<', '\\u003c');
}

async function Similar({ l, locale }: { l: Listing; locale: Locale }) {
  const items = await sapi<Card[]>(`/listings/${l.id}/similar`).catch(() => []), t = listing[locale]; // yordamchi bo'lim: xatosi sahifani buzmasin
  if (!items.length) return null;
  return (
    <section className="wrap mt-16">
      <div className="mb-7 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2"><h2 className="text-3xl">{t.similar}</h2><Link href={searchPath({ deal: l.deal, type: l.type, region: l.regionId })} className="font-medium text-anor-ink underline decoration-line-strong underline-offset-4 hover:decoration-current">{t.similarAll}</Link></div>
      <ListingGrid items={items} />
    </section>
  );
}

export default async function ListingPage({ params }: Props) {
  const { locale, id } = await params;
  if (!isLocale(locale)) notFound();
  const l = await load(id), t = listing[locale], c = common[locale];
  const [me, place, rate] = await Promise.all([getMe(), placeOf(l, locale), l.deal === 'sale' ? papi<{ usd: number }>('/rate', 3600) : null]);
  const mine = me?.id === l.seller.id;
  const area = l.area && `${l.area % 1 ? String(l.area).replace('.', ',') : num(l.area)} m²`;
  const facts = ([
    [t.facts.deal, c.deal[l.deal]], [t.facts.type, c.type[l.type]], [t.facts.rooms, l.rooms], [t.facts.area, area], [t.facts.floor, l.floor], [t.facts.floors, l.floors],
    [t.facts.condition, l.condition && c.condition[l.condition]], [t.facts.published, l.publishedAt && date(l.publishedAt, locale)], [t.facts.views, t.facts.viewsN(l.views)], [t.facts.id, l.id],
  ] as const).filter(([, v]) => v != null && v !== '');
  const inSum = rate && (l.currency === 'usd' ? Math.round(l.price * rate.usd) : l.price);
  const monthly = inSum && Math.round(monthlyPayment(inSum * (1 - MORTGAGE.down / 100), MORTGAGE.rate, MORTGAGE.years * 12) / 10_000) * 10_000;

  const cost = (
    <>
      <p className="font-display text-3xl font-semibold tracking-tight">{price(l.price, l.currency, locale, l.deal)}</p>
      {!!l.area && <p className="mt-1 text-ink-2">{c.perM2}: {price(Math.round(l.price / l.area), l.currency, locale)}</p>}
    </>
  );

  return (
    <ListingFrame id={l.id} count={l.status === 'active'} contact={!mine}>
      {l.status === 'active' && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(l, locale, place) }} />}
      <div className="wrap pt-6 md:pt-8">
        {(mine || me?.role === 'admin') && (
          <section aria-label={mine ? t.manage.mine : t.manage.admin} className="mb-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-4 rounded-frame bg-sunken p-4 md:px-5">
            <div className="grid min-w-0 gap-1">
              <p className="flex flex-wrap items-center gap-2"><b className="font-semibold">{mine ? t.manage.mine : t.manage.admin}</b><Badge tone={TONE[l.status]}>{c.status[l.status]}</Badge></p>
              {mine && <p className="text-ink-2">{t.manage[l.status]}</p>}
              {l.rejectReason && <p className="text-err">{t.manage.reason}: {l.rejectReason}</p>}
            </div>
            <div className="flex flex-wrap gap-2">
              <ButtonLink kind="outline" href={`/account/listings/${l.id}/edit`}>{t.manage.edit}</ButtonLink>
              {mine && l.status === 'active' && <ButtonLink href={`/account/listings/${l.id}/promote`}>{t.manage.promote}</ButtonLink>}
            </div>
          </section>
        )}
        <Gallery photos={l.photos} title={l.title} />

        <div className="mt-8 grid gap-x-14 gap-y-10 lg:grid-cols-[minmax(0,1fr)_22rem] lg:grid-rows-[auto_1fr]">
          <header className="min-w-0">
            {(l.vip || l.top || l.mortgage) && <p className="mb-3 flex flex-wrap gap-1.5">{l.vip && <Badge tone="lit">VIP</Badge>}{l.top && <Badge>TOP</Badge>}{l.mortgage && <Badge tone="ok">{c.mortgageOk}</Badge>}</p>}
            <div className="mb-4 lg:hidden">{cost}</div>
            <h1 className="text-2xl wrap-anywhere md:text-4xl">{l.title}</h1>
            <p className="mt-3 text-ink-2">{[l.address, place.name].filter(Boolean).join(', ')}</p>
            <div className="mt-4 -ml-4 flex flex-wrap items-center gap-1">{!mine && <span className="ml-4 mr-1"><FavoriteButton id={l.id} initial={l.favorite} className="border border-line-strong" /></span>}<ShareButton title={l.title} /></div>
          </header>

          <aside className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
            <div className="grid grid-cols-1 gap-5 rounded-frame border bg-surface p-5 lg:sticky lg:top-24">
              <div className="hidden lg:block">{cost}</div>
              {!mine && <ContactButtons />}
              <div className="md:border-t md:pt-5">
                <h2 className="sr-only">{t.seller.title}</h2>
                <Link href={`/agents/${l.seller.id}`} className="group flex items-center gap-3.5">
                  <Avatar src={l.seller.avatar} name={l.seller.name} size={52} />
                  <span className="min-w-0"><b className="block truncate font-medium group-hover:text-anor-ink">{l.seller.name}</b><span className="text-sm text-ink-2">{l.byOwner ? t.seller.owner : t.seller.agent}</span></span>
                </Link>
                <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2">{l.seller.verified && <Badge tone="ok">{c.verified}</Badge>}{l.seller.rating == null ? <span className="text-sm text-ink-3">{t.seller.noRating}</span> : <Rating value={l.seller.rating} count={l.seller.reviewCount} />}</p>
              </div>
              {!!monthly && (
                <div className="border-t pt-5">
                  <h2 className="font-sans text-base font-medium tracking-normal">{t.monthly.title}</h2>
                  <p className="mt-1 text-lg">{t.monthly.about(price(monthly, 'uzs', locale))}</p><p className="mt-1 text-sm text-ink-3">{t.monthly.note}</p>
                  <Link href={`/mortgage?price=${inSum}&down=${MORTGAGE.down}&years=${MORTGAGE.years}&rate=${MORTGAGE.rate}`} className="mt-2 inline-flex min-h-11 items-center font-medium text-anor-ink underline decoration-line-strong underline-offset-4 hover:decoration-current">{t.monthly.open}</Link>
                </div>
              )}
            </div>
          </aside>

          <div className="grid min-w-0 content-start gap-12">
            <section><h2 className="mb-5 text-2xl">{t.facts.title}</h2><dl className="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3">{facts.map(([name, value]) => <div key={name}><dt className="text-sm text-ink-3">{name}</dt><dd className="font-medium">{value}</dd></div>)}</dl></section>
            {l.amenities.length > 0 && <section><h2 className="mb-4 text-2xl">{t.amenities}</h2><ul className="grid list-disc grid-cols-2 gap-x-6 gap-y-2 pl-5 marker:text-ink-3 sm:grid-cols-3">{l.amenities.map((a) => <li key={a}>{c.amenity[a]}</li>)}</ul></section>}
            <section><h2 className="mb-4 text-2xl">{t.description}</h2>{l.description ? <p className="max-w-prose whitespace-pre-line wrap-anywhere text-lg leading-relaxed">{lines(l.description)}</p> : <p className="text-ink-2">{t.noDescription}</p>}</section>
            <section>
              <h2 className="mb-4 text-2xl">{t.place}</h2>
              {l.lat != null && l.lng != null ? <PlaceMap lat={l.lat} lng={l.lng} /> : <p className="text-ink-2">{t.noPin}</p>}
              {place.region && <Link href={homesPath({ region: place.region, district: place.district, deal: l.deal })} className="mt-3 inline-flex min-h-11 items-center font-medium text-anor-ink underline decoration-line-strong underline-offset-4 hover:decoration-current">{t.around((place.district ?? place.region).name[locale])}</Link>}
            </section>
            {!mine && <div className="-ml-4"><ReportButton id={l.id} /></div>}
          </div>
        </div>
      </div>
      <Suspense fallback={<div aria-hidden className="wrap mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">{[1, 2, 3, 4].map((n) => <Skeleton key={n} className="aspect-[4/5] rounded-frame" />)}</div>}><Similar l={l} locale={locale} /></Suspense>
    </ListingFrame>
  );
}

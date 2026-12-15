import type { Listing, ListingStatus, Page } from '@shared';
import { LISTING_STATUSES } from '@shared';
import { type AccountProps, enter, pageOf, titled } from '@/components/account/page';
import { Link } from '@/components/link';
import { Panes } from '@/components/listing-card';
import { RowActions } from '@/components/sell/row-actions';
import { ButtonLink } from '@/components/ui/button';
import { Badge, Empty, PageHead, Pagination, type Tone } from '@/components/ui/misc';
import { common } from '@/i18n/common';
import { sell } from '@/i18n/sell';
import { date, num, price } from '@/lib/format';
import { sapi } from '@/lib/server';

export const generateMetadata = titled((t) => t.listings);

const LIMIT = 10;
const tone: Record<ListingStatus, Tone> = { draft: 'neutral', pending: 'neutral', active: 'ok', rejected: 'err', archived: 'neutral' };

export default async function MyListings({ params, searchParams }: AccountProps) {
  const { locale } = await enter(params, '/account/listings'), t = sell[locale].mine, c = common[locale];
  const q = await searchParams, status = LISTING_STATUSES.find((s) => s === q.status), page = pageOf(q.page), now = Date.now();
  const [list, ...counts] = await Promise.all([
    sapi<Page<Listing>>(`/me/listings?limit=${LIMIT}&page=${page}${status ? `&status=${status}` : ''}`),
    ...LISTING_STATUSES.map((s) => sapi<Page<Listing>>(`/me/listings?status=${s}&limit=1`)),
  ]);
  const rows = list.items;
  const tabs = [{ s: undefined, label: c.action.all, n: counts.reduce((n, x) => n + x.total, 0) }, ...LISTING_STATUSES.map((s, i) => ({ s, label: c.status[s], n: counts[i]!.total })).filter((x) => x.n || x.s === status)];
  const ahead = (iso: string | null): iso is string => !!iso && Date.parse(iso) > now;
  if (!tabs[0]!.n) return <><PageHead title={t.title} /><Empty title={t.empty} hint={t.emptyHint}><ButtonLink href="/post">{c.nav.post}</ButtonLink></Empty></>;
  return (
    <>
      <PageHead title={t.title}><ButtonLink href="/post">{c.nav.post}</ButtonLink></PageHead>
      <nav aria-label={t.tabs} className="-mx-4 mb-2 flex gap-1 overflow-x-auto px-4 py-1 md:mx-0 md:flex-wrap md:px-0">
        {tabs.map((x) => <Link key={x.label} href={`/account/listings${x.s ? `?status=${x.s}` : ''}`} aria-current={x.s === status ? 'page' : undefined} className={`flex min-h-11 shrink-0 items-center gap-2 rounded-control px-3.5 font-medium transition-colors duration-150 ${x.s === status ? 'bg-anor-soft text-anor-ink' : 'text-ink-2 hover:bg-sunken hover:text-ink'}`}>{x.label}<span className="font-normal opacity-75">{num(x.n)}</span></Link>)}
      </nav>
      {!rows.length ? <Empty title={t.none} hint={t.noneHint}><ButtonLink href="/account/listings" kind="outline">{t.showAll}</ButtonLink></Empty> : (
        <ul className="border-t">
          {rows.map((l) => (
            <li key={l.id} className="grid grid-cols-[6.5rem_minmax(0,1fr)] gap-x-4 gap-y-4 border-b py-5 sm:grid-cols-[10rem_minmax(0,1fr)] sm:gap-x-6">
              <Panes photos={l.photos.slice(0, 1)} alt="" className="aspect-[4/3] self-start" />
              <div className="grid content-start gap-1">
                <p className="flex flex-wrap gap-1.5"><Badge tone={tone[l.status]}>{c.status[l.status]}</Badge>{ahead(l.vipUntil) && <Badge tone="lit">{t.vip(date(l.vipUntil, locale))}</Badge>}{ahead(l.topUntil) && <Badge tone="lit">{t.top(date(l.topUntil, locale))}</Badge>}</p>
                <p className="mt-1 font-display text-xl font-semibold tracking-tight wrap-anywhere">{price(l.price, l.currency, locale, l.deal)}</p>
                <h2 className="font-sans text-base font-medium leading-snug tracking-normal"><Link href={`/listing/${l.id}`} className="line-clamp-2 break-words hover:text-anor-ink">{l.title}</Link></h2>
                {l.publishedAt && <p className="flex flex-wrap gap-x-5 text-sm text-ink-3"><span>{t.views(l.views, num(l.views))}</span>{l.expiresAt && (l.status === 'active' || l.status === 'archived') && <span>{l.status === 'active' ? t.until(date(l.expiresAt, locale)) : t.ended(date(l.expiresAt, locale))}</span>}</p>}
              </div>
              <div className="col-span-2 grid gap-3 sm:col-span-1 sm:col-start-2">
                {l.status === 'rejected' && l.rejectReason && <p className="break-words rounded-control bg-err-soft px-4 py-3 text-ink"><b className="font-medium text-err">{t.reason}:</b> {l.rejectReason}</p>}
                <RowActions id={l.id} title={l.title} status={l.status} expired={!!l.publishedAt && !!l.expiresAt && !ahead(l.expiresAt)} />
              </div>
            </li>
          ))}
        </ul>
      )}
      <Pagination page={page} limit={LIMIT} total={list.total} locale={locale} to={(n) => `/account/listings?${status ? `status=${status}&` : ''}page=${n}`} />
    </>
  );
}

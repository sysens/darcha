'use client';
import type { ListingCard as Card } from '@shared';
import { common } from '@/i18n/common';
import { thumb } from '@/lib/api';
import { price } from '@/lib/format';
import { FavoriteButton } from './favorite-button';
import { Link, useLocale } from './link';
import { usePlace } from './providers';
import { Badge } from './ui/misc';

/** Derazaning oynalari: 1, 2 yoki 3 surat, orasida rom. `big` — asosiy oyna uchun katta nusxa. */
export function Panes({ photos, alt, big, className = '' }: { photos: string[]; alt: string; big?: boolean; className?: string }) {
  const p = photos.slice(0, 3);
  const pane = 'size-full rounded-pane object-cover';
  if (!p.length) return <div className={`grid place-items-center bg-sunken text-line-strong ${className}`}><svg viewBox="0 0 48 48" width="56" aria-hidden fill="none" stroke="currentColor" strokeWidth="2"><rect x="7" y="5" width="34" height="38" rx="2" /><path d="M24 5v38M7 20h34" /></svg></div>;
  return (
    <div className={`grid gap-[3px] overflow-hidden rounded-frame ${p.length > 1 ? 'grid-cols-[2.1fr_1fr]' : ''} ${p.length === 3 ? 'grid-rows-2' : ''} ${className}`}>
      {p.map((src, i) => <img key={src} src={big && i === 0 ? src : thumb(src)} alt={i === 0 ? alt : ''} loading="lazy" decoding="async" className={`${pane} min-h-0 ${i === 0 && p.length === 3 ? 'row-span-2' : ''}`} />)}
    </div>
  );
}

export function useFacts(l: Pick<Card, 'rooms' | 'area' | 'floor' | 'floors' | 'type'>) {
  const t = common[useLocale()];
  return [l.rooms && t.rooms(l.rooms), l.area && `${String(l.area).replace('.', ',')} m²`, l.floor != null && l.type !== 'house' && l.type !== 'land' && t.floorOf(l.floor, l.floors)].filter(Boolean).join(', ');
}

export function ListingCard({ l, layout = 'grid' }: { l: Card; layout?: 'grid' | 'row' }) {
  const locale = useLocale(), t = common[locale], place = usePlace(l.regionId, l.districtId), facts = useFacts(l);
  const row = layout === 'row';
  return (
    <article className={`group relative ${row ? 'grid grid-cols-[7.5rem_1fr] gap-3 border-b py-4 sm:grid-cols-[15rem_1fr] sm:gap-6' : 'grid content-start gap-3'}`}>
      <div className="relative">
        <Panes photos={l.photos} alt="" className="aspect-[4/3]" />
        <div className="absolute left-2 top-2 flex gap-1.5">{l.vip && <Badge tone="lit">VIP</Badge>}{l.top && <Badge>TOP</Badge>}</div>
        {!row && <FavoriteButton id={l.id} initial={l.favorite} className="absolute right-2 top-2 z-10" />}
      </div>
      <div className="grid min-w-0 content-start gap-1">
        {/* Raqam bo'linmaydi, "so'm" esa tor qatorda keyingi qatorga o'tishi mumkin. */}
        <p className={`font-display font-semibold tracking-tight ${row ? 'pr-12 text-lg sm:text-xl' : 'text-xl'}`}>{price(l.price, l.currency, locale, l.deal).replace(/\u00a0(?=\D)/, ' ')}</p>
        <h3 className={`truncate font-sans text-base font-medium tracking-normal ${row ? 'pr-12' : ''}`}><Link href={`/listing/${l.id}`} className="after:absolute after:inset-0 group-hover:text-anor-ink">{l.title}</Link></h3>
        <p className="text-ink-2">{facts}</p>
        <p className="truncate text-sm text-ink-3">{place}</p>
        {row && <p className="mt-1 hidden flex-wrap gap-1.5 sm:flex">{l.mortgage && <Badge tone="ok">{t.mortgageOk}</Badge>}<Badge>{l.byOwner ? t.owner : t.agent}</Badge></p>}
      </div>
      {row && <FavoriteButton id={l.id} initial={l.favorite} className="absolute right-0 top-4 z-10" />}
    </article>
  );
}
export const ListingGrid = ({ items }: { items: Card[] }) => <div className="grid grid-cols-1 gap-x-6 gap-y-9 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{items.map((l) => <ListingCard key={l.id} l={l} />)}</div>;

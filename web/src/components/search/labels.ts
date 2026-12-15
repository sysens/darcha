import type { ListingQuery } from '@shared';
import type { Locale } from '@/i18n';
import { common } from '@/i18n/common';
import { search } from '@/i18n/search';
import { num, priceShort } from '@/lib/format';
import type { GeoRegion } from '../providers';
import type { FilterKey } from './logic';

const range = (t: (typeof search)['uz']['chip'], from: string | undefined, to: string | undefined) => (from && to ? t.range(from, to) : to ? t.upTo(to) : t.over(from!));

/** Yoqilgan filtrning odam o'qiydigan nomi: chip, saqlangan qidiruv nomi va bo'sh holat uchun. */
export function filterLabel(key: FilterKey, q: ListingQuery, locale: Locale, geo: GeoRegion[]): string {
  const t = search[locale], c = common[locale];
  switch (key) {
    case 'q': return q.q!;
    case 'deal': return c.deal[q.deal!];
    case 'type': return c.type[q.type!];
    case 'rooms': return q.rooms!.length === 1 && q.rooms![0]! < 5 ? c.rooms(q.rooms![0]!) : t.chip.rooms(q.rooms!.map((n) => (n === 5 ? '5+' : n)).join(', '));
    case 'price': { const f = (n?: number) => (n ? priceShort(n, q.currency ?? 'usd', locale) : undefined); return range(t.chip, f(q.priceFrom), f(q.priceTo)); }
    case 'area': { const f = (n?: number) => (n ? `${num(n)} m²` : undefined); return range(t.chip, f(q.areaFrom), f(q.areaTo)); }
    case 'region': return geo.find((r) => r.id === q.region)?.name ?? t.region;
    case 'district': return geo.flatMap((r) => r.districts).find((d) => d.id === q.district)?.name ?? t.district;
    case 'condition': return c.condition[q.condition!];
    case 'owner': return t.owner;
    case 'mortgage': return c.mortgageOk;
    case 'days': return t.lastDays(q.days!);
    default: return t.chip[key];
  }
}

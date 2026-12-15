import type { Deal, ListingQuery, PropertyType } from '../../../../shared/types.ts';
import { toQuery } from '../../lib/search.ts';

export type View = 'grid' | 'list' | 'map';
export const parseView = (v: unknown): View => (v === 'list' || v === 'map' ? v : 'grid');

/** Filtrni o'zgartiradi va unga bog'liq, endi ma'nosini yo'qotgan shartlarni tozalaydi. `patch`da ochiq berilgani ustun turadi. */
export function change(q: ListingQuery, patch: ListingQuery): ListingQuery {
  const next: ListingQuery = { ...q, page: undefined };
  const touched = (k: 'deal' | 'region' | 'district') => k in patch && patch[k] !== q[k];
  if (touched('deal')) next.priceFrom = next.priceTo = undefined; // ijara va sotuv narxlari yuzlab marta farq qiladi
  if (touched('region')) next.district = next.bbox = undefined;
  if (touched('district')) next.bbox = undefined;
  if (patch.type === 'land' || patch.type === 'commercial') next.rooms = undefined;
  return { ...next, ...patch };
}

/** Teskari yozilgan oraliqlarni to'g'rilaydi, standart qiymatlarni tashlab yuboradi. */
export function tidy(q: ListingQuery): ListingQuery {
  const n = { ...q };
  if (n.priceFrom && n.priceTo && n.priceFrom > n.priceTo) [n.priceFrom, n.priceTo] = [n.priceTo, n.priceFrom];
  if (n.areaFrom && n.areaTo && n.areaFrom > n.areaTo) [n.areaFrom, n.areaTo] = [n.areaTo, n.areaFrom];
  if (!n.priceFrom && !n.priceTo) n.currency = undefined;
  if (n.sort === 'new') n.sort = undefined;
  if (n.page === 1) n.page = undefined;
  return n;
}
/** Sahifa manzili (til prefiksisiz). */
export function searchPath(q: ListingQuery, view: View = 'grid') {
  const all = [toQuery(tidy(q)),view !== 'grid' && `view=${view}`].filter(Boolean).join('&');
  return all ? `/search?${all}` : '/search';
}

const KEYS = ['q', 'deal', 'type', 'rooms', 'price', 'region', 'district', 'area', 'condition', 'owner', 'mortgage', 'days', 'vip', 'seller', 'bbox'] as const;
export type FilterKey = (typeof KEYS)[number];
export interface ActiveFilter { key: FilterKey; patch: ListingQuery }

/** Yoqilgan filtrlar va har birini olib tashlaydigan o'zgarish. */
export function activeFilters(q: ListingQuery): ActiveFilter[] {
  return KEYS.flatMap((key) => {
    const fields: (keyof ListingQuery)[] = key === 'price' ? ['priceFrom', 'priceTo'] : key === 'area' ? ['areaFrom', 'areaTo'] : [key];
    return fields.some((f) => q[f] !== undefined) ? [{ key, patch: Object.fromEntries(fields.map((f) => [f, undefined])) }] : [];
  });
}

const DEAL_SLUG: Record<Deal, string> = { sale: 'sotuv', rent: 'ijara', daily: 'kunlik' };
const TYPE_SLUG: Record<PropertyType, string> = { apartment: 'kvartira', house: 'hovli', land: 'yer', commercial: 'tijorat' };
const keyOf = <K extends string>(slugs: Record<K, string>, slug?: string) => (Object.keys(slugs) as K[]).find((k) => slugs[k] === slug);
type Slugged = { slug: string };

/** /homes/<viloyat>/<tuman>/<bitim>/<tur> — har biri ixtiyoriy, tartibi qat'iy (bitta sahifaga bitta manzil). */
export const homesPath = ({ region, district, deal, type }: { region?: Slugged; district?: Slugged; deal?: Deal; type?: PropertyType }) =>
  ['/homes', region?.slug, region && district?.slug, deal && DEAL_SLUG[deal], type && TYPE_SLUG[type]].filter(Boolean).join('/');

/** Noma'lum yoki noto'g'ri tartibdagi bo'lak bo'lsa — null. */
export function parseHomes<D extends Slugged, R extends Slugged>(slug: string[], geo: (R & { districts: D[] })[]) {
  const rest = [...slug];
  const take = <T>(found: T | undefined) => { if (found) rest.shift(); return found; };
  const region = take(geo.find((r) => r.slug === rest[0]));
  const district = take(region?.districts.find((d) => d.slug === rest[0]));
  const deal = take(keyOf(DEAL_SLUG, rest[0]));
  const type = take(keyOf(TYPE_SLUG, rest[0]));
  return rest.length ? null : { region, district, deal, type };
}

/** "Чиланзарский район" → "Чиланзарском районе": ruscha sarlavhada joy nomi predlojniy kelishigida turadi. */
export const ruIn = (name: string) => name
  .replace(/ий район$/, 'ом районе').replace(/ая область$/, 'ой области').replace(/^Город /, 'городе ').replace(/^Республика /, 'Республике ');

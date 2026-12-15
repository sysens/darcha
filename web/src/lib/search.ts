import { CONDITIONS, CURRENCIES, DEALS, PROPERTY_TYPES, SORTS, type ListingQuery } from '../../../shared/types.ts';

type Params = Record<string, string | string[] | undefined>;
const one = (v: Params[string]) => (Array.isArray(v) ? v[0] : v);
const pos = (v?: string) => { const n = Number(v); return v && Number.isFinite(n) && n > 0 ? n : undefined; };
const pick = <T extends string>(list: readonly T[], v?: string) => (list as readonly string[]).includes(v ?? '') ? (v as T) : undefined;

/** URL → ListingQuery. Buzilgan qiymatlar tashlab yuboriladi: eski yoki qo'lda yozilgan havola ham ochiladi. */
export function parseQuery(p: Params): ListingQuery {
  const g = (k: string) => one(p[k]);
  const rooms = g('rooms')?.split(',').map(Number).filter((n) => Number.isInteger(n) && n >= 1 && n <= 5);
  const bbox = g('bbox')?.split(',').map(Number);
  const q: ListingQuery = {
    q: g('q')?.trim().slice(0, 100) || undefined, deal: pick(DEALS, g('deal')), type: pick(PROPERTY_TYPES, g('type')),
    region: pos(g('region')), district: pos(g('district')), rooms: rooms?.length ? rooms : undefined,
    priceFrom: pos(g('priceFrom')), priceTo: pos(g('priceTo')), currency: pick(CURRENCIES, g('currency')),
    areaFrom: pos(g('areaFrom')), areaTo: pos(g('areaTo')), condition: pick(CONDITIONS, g('condition')),
    owner: g('owner') === '1' || undefined, mortgage: g('mortgage') === '1' || undefined, vip: g('vip') === '1' || undefined,
    days: pos(g('days')), seller: pos(g('seller')),
    bbox: bbox?.length === 4 && bbox.every(Number.isFinite) ? (bbox as ListingQuery['bbox']) : undefined,
    sort: pick(SORTS, g('sort')), page: pos(g('page')),
  };
  return Object.fromEntries(Object.entries(q).filter(([, v]) => v !== undefined));
}

/** ListingQuery → "deal=sale&rooms=1,2" (bo'sh qiymatlarsiz, `?`siz). */
export function toQuery(q: ListingQuery): string {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(q)) if (v !== undefined && v !== '' && v !== false) p.set(k, v === true ? '1' : Array.isArray(v) ? v.join(',') : String(v));
  return p.toString().replaceAll('%2C', ',');
}

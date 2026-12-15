import { z } from 'zod';
import { CONDITIONS, CURRENCIES, DEALS, PROPERTY_TYPES, SORTS, type Listing, type ListingCard, type SellerBrief } from '../../../shared/types.ts';
import type { Q, Row } from '../db.ts';
import { notFound, pageQuery } from './http.ts';
import { dropPhotos } from './images.ts';
import { usdRate } from './rate.ts';

/** SQL parametrlarini tartib raqami bilan yig'adi: `where id = ${p.add(5)}` → `where id = $1`. */
export class Params {
  values: unknown[] = [];
  add(v: unknown) { this.values.push(v); return `$${this.values.length}`; }
}

const num = z.coerce.number().nonnegative().max(1e13); // 0 yoki bo'sh — filtr yo'q
const geoId = z.coerce.number().int().max(2 ** 31 - 1);
const flag = z.enum(['1', 'true']).transform(() => true);
/** GET /listings va unga o'xshash so'rovlar. Noma'lum parametrlar e'tiborsiz qoldiriladi. */
export const listingQuery = pageQuery.extend({
  q: z.string().trim().max(100).optional(),
  deal: z.enum(DEALS).optional(), type: z.enum(PROPERTY_TYPES).optional(),
  region: geoId.optional(), district: geoId.optional(),
  rooms: z.string().regex(/^[1-5](,[1-5])*$/).transform((s) => s.split(',').map(Number)).optional(),
  priceFrom: num.optional(), priceTo: num.optional(), currency: z.enum(CURRENCIES).default('usd'),
  areaFrom: num.optional(), areaTo: num.optional(), condition: z.enum(CONDITIONS).optional(),
  owner: flag.optional(), mortgage: flag.optional(), vip: flag.optional(),
  days: z.coerce.number().int().min(1).max(365).optional(), seller: z.coerce.number().int().optional(),
  bbox: z.string().transform((s) => s.split(',').map(Number)).refine((b) => b.length === 4 && b.every(Number.isFinite)).optional(),
  sort: z.enum(SORTS).default('new'),
});
export type ParsedListingQuery = z.infer<typeof listingQuery>;

// 001_init.sql dagi trigram indeks bilan bir xil ifoda
const SEARCH_TEXT = `lower(l.title || ' ' || l.description || ' ' || coalesce(l.address,''))`;
// shortcut: narx so'rov paytida so'mga o'giriladi (indekssiz); ~100 ming faol e'londan keyin price_uzs ustuni va indeks kerak bo'ladi.
const PRICE_UZS = (rate: string) => `(case when l.currency = 'usd' then l.price * ${rate}::float8 else l.price end)`;

/** Ommaga ko'rinadigan e'lonlar sharti. `l` — listings taxallusi. */
export async function publicFilter(q: Q, f: Partial<ParsedListingQuery>, p: Params) {
  const usd = await usdRate(q);
  const where = [`l.status = 'active'`, `(l.expires_at is null or l.expires_at > now())`];
  const eq = (col: string, v: unknown) => v !== undefined && where.push(`l.${col} = ${p.add(v)}`);
  eq('deal', f.deal); eq('type', f.type); eq('region_id', f.region); eq('district_id', f.district); eq('condition', f.condition); eq('user_id', f.seller);
  if (f.owner) where.push('l.by_owner');
  if (f.mortgage) where.push('l.mortgage');
  if (f.vip) where.push('l.vip_until > now()');
  if (f.rooms) where.push(f.rooms.includes(5) ? `(l.rooms = any(${p.add(f.rooms)}::int[]) or l.rooms >= 5)` : `l.rooms = any(${p.add(f.rooms)}::int[])`);
  if (f.areaFrom) where.push(`l.area >= ${p.add(f.areaFrom)}`);
  if (f.areaTo) where.push(`l.area <= ${p.add(f.areaTo)}`);
  if (f.days) where.push(`l.published_at > now() - make_interval(days => ${p.add(f.days)})`);
  if (f.bbox) where.push(`l.lng between ${p.add(f.bbox[0])} and ${p.add(f.bbox[2])} and l.lat between ${p.add(f.bbox[1])} and ${p.add(f.bbox[3])}`);
  const k = f.currency === 'uzs' ? 1 : usd;
  if (f.priceFrom) where.push(`${PRICE_UZS(p.add(usd))} >= ${p.add(f.priceFrom * k)}::float8`);
  if (f.priceTo) where.push(`${PRICE_UZS(p.add(usd))} <= ${p.add(f.priceTo * k)}::float8`);
  const words = (f.q ?? '').toLowerCase().split(/\s+/).filter(Boolean).slice(0, 6);
  for (const w of words) where.push(`${SEARCH_TEXT} like ${p.add('%' + w.replace(/[\\%_]/g, '\\$&') + '%')}`);
  return { where: where.join(' and '), usd };
}
export function orderBy(sort: ParsedListingQuery['sort'], usd: number, p: Params) {
  const by = sort === 'cheap' ? `${PRICE_UZS(p.add(usd))} asc` : sort === 'expensive' ? `${PRICE_UZS(p.add(usd))} desc`
    : sort === 'area' ? 'l.area desc nulls last' : 'l.bumped_at desc nulls last';
  return `(l.top_until > now()) is true desc, ${by}, l.id desc`;
}

/** `select ${LISTING_COLUMNS(me)} from listings l …` → toCard(). me — joriy foydalanuvchi id'si uchun parametr. */
export const LISTING_COLUMNS = (me: string) => `l.*, (l.vip_until > now()) is true is_vip, (l.top_until > now()) is true is_top,
  coalesce((select array_agg(lp.url order by lp.position) from listing_photos lp where lp.listing_id = l.id), '{}') photos,
  exists (select 1 from favorites f where f.listing_id = l.id and f.user_id = ${me}) is_favorite`;
/** `… from listings l join users u on u.id = l.user_id` → toListing(). */
export const SELLER_COLUMNS = `u.id seller_id, u.name seller_name, u.avatar seller_avatar, u.role seller_role, u.verified_at seller_verified_at,
  (select avg(r.rating)::float8 from reviews r where r.seller_id = u.id) seller_rating, (select count(*) from reviews r where r.seller_id = u.id) seller_review_count`;

export const toSeller = (r: Row): SellerBrief => ({
  id: r.seller_id, name: r.seller_name ?? 'Foydalanuvchi', avatar: r.seller_avatar, role: r.seller_role, verified: !!r.seller_verified_at,
  rating: r.seller_rating == null ? null : Math.round(r.seller_rating * 10) / 10, reviewCount: r.seller_review_count,
});
export const toCard = (r: Row): ListingCard => ({
  id: r.id, deal: r.deal, type: r.type, title: r.title, price: r.price, currency: r.currency, area: r.area, rooms: r.rooms, floor: r.floor, floors: r.floors,
  regionId: r.region_id, districtId: r.district_id, lat: r.lat, lng: r.lng, photos: r.photos, vip: r.is_vip, top: r.is_top, mortgage: r.mortgage, byOwner: r.by_owner,
  favorite: r.is_favorite, status: r.status, publishedAt: r.published_at,
});
export const toListing = (r: Row): Listing => ({
  ...toCard(r), description: r.description, address: r.address, condition: r.condition, amenities: r.amenities, rejectReason: r.reject_reason, views: r.views,
  expiresAt: r.expires_at, vipUntil: r.vip_until, topUntil: r.top_until, createdAt: r.created_at, updatedAt: r.updated_at, seller: toSeller(r),
});
export async function findListing(q: Q, id: number, me = 0): Promise<(Listing & { userId: number }) | null> {
  const { rows: [r] } = await q.query(`select ${LISTING_COLUMNS('$2')}, ${SELLER_COLUMNS} from listings l join users u on u.id = l.user_id where l.id = $1`, [id, me]);
  return r ? { ...toListing(r), userId: r.user_id } : null;
}
/** ownerId null — admin: istalgan e'lon. */
export async function deleteListing(q: Q, id: number, ownerId: number | null) {
  const { rows: [l] } = await q.query(
    `delete from listings l where l.id = $1 and ($2::bigint is null or l.user_id = $2)
     returning array(select p.url from listing_photos p where p.listing_id = l.id) photos`, [id, ownerId]);
  if (!l) throw notFound("E'lon");
  await dropPhotos(q, l.photos);
}

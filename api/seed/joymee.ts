// joymee.uz ochiq API'sidan haqiqiy e'lonlarni darcha bazasiga oladi (lokal va demo rejim uchun, ixtiyoriy).
//   node seed/run.ts joymee [count]   — `count` ta YANGI e'lon qo'shadi (standart 60), keyin VIP, TOP va rieltorlarni yangilaydi
//   node seed/run.ts joymee 0         — faqat yangilaydi
// Olinganlari joymee_listings'da turadi va qayta so'ralmaydi. Har e'lon alohida yoziladi: uzilib qolsa, olingani qoladi.
import { createHash } from 'node:crypto';
import { mkdir, stat } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import sharp from 'sharp';
import type { Condition, Deal, PropertyType } from '../../shared/types.ts';
import type { Db } from '../src/db.ts';
import { env } from '../src/env.ts';
import { REGIONS } from './geo.ts';

const API = 'https://api.joymee.uz/api/v1';
const HEADERS = { 'X-Platform': '3', Accept: 'application/json', 'User-Agent': 'Mozilla/5.0' };

// Kodlar joymee.uz saytining o'z skriptlaridan olingan (2026-12). 2 = "ta'mir talab emas": darcha'da mos holat yo'q.
const DEAL: Record<number, Deal> = { 1: 'daily', 2: 'rent', 3: 'sale' };
const REPAIR: Record<number, Condition> = { 1: 'needs', 3: 'cosmetic', 4: 'euro', 5: 'designer', 6: 'capital' };
const HOUSE = /hovli|xovli|ҳовли|ховли|(^|\s)(uy|уй|дом)(\s|$)|kott?ed[jz]|коттедж|villa|вилла|dacha|дача/i;
const LAND = /(^|\s)(yer|ер)(\s|$)|земл|участ|uchast/i;

/** joymee'da hovli va yer bitta tur (2), mehmonxona (3) esa darcha'da yo'q. */
function typeOf(d: any, deal: Deal): PropertyType | null {
  if (d.property_type === 1) return 'apartment';
  if (d.property_type === 4) return 'commercial';
  if (d.property_type !== 2) return null;
  return deal !== 'sale' || d.detail?.floors_count || (HOUSE.test(d.title) && !LAND.test(d.title)) ? 'house' : 'land';
}

/** Hovli uchun joymee faqat yer maydonini beradi, uyniki noma'lum — null. Yer sotixda, lekin ba'zilar m² yozadi (300 = 3 sotix). */
function areaOf(type: PropertyType, raw: unknown) {
  const n = Number(raw);
  if (!(n > 0) || type === 'house') return null;
  return type === 'land' && n < 100 ? Math.round(n * 100) : n;
}

const int = (v: unknown, lo: number, hi: number) => {
  const n = Math.round(Number(v ?? NaN));
  return n >= lo && n <= hi ? n : null;
};

/** joymee e'loni → listings ustunlari. Darcha'da ko'rsatib bo'lmaydigan e'lon (chet el, narxsiz, raqamsiz, mehmonxona) — null. */
export function toListing(d: any) {
  const region = REGIONS.find((r) => r.name.uz === d.region?.name), deal = DEAL[d.deal_type], type = deal && typeOf(d, deal);
  const price = Math.round(Number(d.pricing?.price)), det = d.detail ?? {}, at = new Date(d.ads_at ?? Date.now());
  if (!region || !deal || !type || !(price > 0) || !d.phone_number || !d.seller || !d.title) return null;
  return {
    deal, type, title: String(d.title).slice(0, 200), description: String(d.description ?? ''),
    price, currency: d.pricing.currency === 1 ? 'uzs' : 'usd', area: areaOf(type, det.area_m2), rooms: int(det.room_quantity, 1, 50),
    floor: int(det.floor_number, -2, 100), floors: int(det.floors_count, 1, 100), condition: REPAIR[det.repair] ?? null,
    mortgage: !!d.mortgage_available, by_owner: d.advertiser_type === 1,
    region_id: region.id, district_id: region.districts.find((x) => x.name.uz === d.district?.name)?.id ?? null,
    address: d.address_line || null, lat: d.location?.latitude ?? null, lng: d.location?.longitude ?? null,
    contact_phone: d.phone_number as string, views: d.stats?.views ?? 0, published_at: at, bumped_at: at, created_at: at,
  };
}

async function get(url: string) {
  const r = await fetch(url, { headers: HEADERS, signal: AbortSignal.timeout(25_000) });
  if (!r.ok) throw new Error(`${url} → ${r.status}`);
  return r;
}
const getJson = async (path: string): Promise<any> => (await get(API + path)).json();
const skip = (e: unknown) => void console.error('joymee: o\'tkazib yuborildi —', e instanceof Error ? e.message : e);
const exists = (p: string) => stat(p).then(() => true, () => false);

/** CDN boshqa saytga surat bermaydi, shuning uchun nusxasi olinadi: katta + 640 pikselli `_s`. */
async function savePhoto(src: string): Promise<string> {
  const name = createHash('sha1').update(src).digest('hex'), dir = resolve(env.uploadDir, 'joymee');
  const big = join(dir, `${name}.webp`), small = join(dir, `${name}_s.webp`);
  if (!(await exists(big)) || !(await exists(small))) {
    const img = sharp(Buffer.from(await (await get(src)).arrayBuffer()), { limitInputPixels: 60_000_000 }).autoOrient();
    await mkdir(dir, { recursive: true });
    await img.clone().resize({ width: 1600, height: 1600, fit: 'inside', withoutEnlargement: true }).webp({ quality: 80 }).toFile(big);
    await img.clone().resize(640).webp({ quality: 80 }).toFile(small);
  }
  return `/uploads/joymee/${name}.webp`;
}

/** Sotuvchi akkaunti uchun raqam: +99800 — O'zbekistonda yo'q kod, haqiqiy odamnikiga tushmaydi. Haqiqiysi contact_phone'da. */
const sellerPhone = (id: number) => `+99800${String(id).padStart(7, '0')}`;

const ALL = '?', VIP = 'vip/?page_size=10&', TOP = '?is_top=true&';
const VIP_SHOWN = 24;

/** Ro'yxatda `subscription` belgisi `mark` bo'lgan e'lonlar. Yiqilgan sahifa o'tkazib yuboriladi, birinchisi yiqilsa — xato. */
async function idsOf(list: string, mark: unknown): Promise<number[]> {
  const ids = new Set<number>();
  for (let page = 1, pages = 1; page <= pages; page++) {
    const data = await getJson(`/announcement/${list}page=${page}`).catch((e) => { if (page === 1) throw e; skip(e); });
    if (!data) continue;
    pages = data.total_pages;
    for (const r of data.results) if (r.subscription === mark) ids.add(r.id);
  }
  return [...ids];
}

/** joymee'dagi VIP, TOP va rieltorlarni darcha'ga o'tkazadi. Umumiy ro'yxatda VIP ham TOP (2) bo'lib keladi, shuning uchun VIP'lar alohida ro'yxatdan olinadi. */
export async function refreshJoymee(db: Db) {
  const vip = await idsOf(VIP, 'VIP'), top = await idsOf(TOP, 2); // 3 — shunchaki ko'tarilgan, belgi emas
  const { rows: [have] } = await db.query('select count(*) n from joymee_listings where joymee_id = any($1)', [vip]);
  await seedJoymee(db, VIP_SHOWN - have!.n, VIP);
  // joymee muddatini aytmaydi: belgi e'lon muddatigacha turadi va har yangilashda qayta hisoblanadi
  await db.query(
    `update listings l set vip_until = case when j.joymee_id = any($1) then l.expires_at end, top_until = case when j.joymee_id = any($2) then l.expires_at end
     from joymee_listings j where j.listing_id = l.id`, [vip, top]);
  await db.query(
    `update users set role = 'agent' where role = 'user' and id in (select l.user_id from listings l join joymee_listings j on j.listing_id = l.id where not l.by_owner)`);
  const { rows: [n] } = await db.query(
    `select count(l.vip_until) vip, count(l.top_until) top, count(distinct u.id) filter (where u.role = 'agent') agents
     from joymee_listings j join listings l on l.id = j.listing_id join users u on u.id = l.user_id`);
  return n as { vip: number; top: number; agents: number };
}

export async function seedJoymee(db: Db, target = 60, from = ALL): Promise<number> {
  const seen = new Set((await db.query<{ joymee_id: number }>('select joymee_id from joymee_listings')).rows.map((r) => r.joymee_id));
  let imported = 0;
  for (let page = 1, pages = 1; imported < target && page <= pages; page++) {
    const list = await getJson(`/announcement/${from}page=${page}`);
    pages = list.total_pages;
    for (const { id } of list.results) {
      if (imported >= target) break;
      if (seen.has(id)) continue;
      seen.add(id);
      const d = await getJson(`/announcement/${id}/`).catch(skip), listing = d && toListing(d);
      if (!listing) continue;
      const photos = (await Promise.all((d.media ?? []).slice(0, 6).map((m: any) => savePhoto(m.file.url).catch(skip)))).filter(Boolean);

      await db.tx(async (q) => {
        const s = d.seller, name = [s.first_name, s.last_name].filter(Boolean).join(' ').trim() || s.username;
        const { rows: [user] } = await q.query(
          `insert into users(phone, name, about, verified_at) values ($1, $2, $3, case when $4::boolean then now() end)
           on conflict (phone) do update set name = excluded.name, verified_at = excluded.verified_at returning id`,
          [sellerPhone(s.id), name, s.bio || null, !!s.is_verified]);
        const row = { ...listing, user_id: user!.id, status: 'active', expires_at: new Date(Date.now() + 30 * 86_400_000) }, cols = Object.keys(row);
        const { rows: [l] } = await q.query(
          `insert into listings(${cols.join(', ')}) values (${cols.map((_, i) => `$${i + 1}`).join(', ')}) returning id`, Object.values(row));
        for (const [i, url] of photos.entries()) await q.query('insert into listing_photos(listing_id, url, position) values ($1,$2,$3)', [l!.id, url, i]);
        await q.query('insert into joymee_listings(joymee_id, listing_id) values ($1,$2)', [id, l!.id]);
      });
      imported++;
    }
  }
  return imported;
}

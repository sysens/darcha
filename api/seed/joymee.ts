// joymee.uz ochiq API'sidan haqiqiy e'lonlarni darcha bazasiga oladi (lokal uchun, ixtiyoriy).
//   node seed/run.ts joymee [count]   — taxminan `count` ta faol e'lon (standart 60)
// Qayta ishga tushirish xavfsiz: avval oldingi import o'chiriladi (sotuvchilar +99888… bandida), keyin yangisi yoziladi.
import { createHash } from 'node:crypto';
import { mkdir, stat } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import sharp from 'sharp';
import type { Condition, Deal, PropertyType } from '../../shared/types.ts';
import type { Db } from '../src/db.ts';
import { REGIONS } from './geo.ts';

const API = 'https://api.joymee.uz/api/v1';
const HEADERS = { 'X-Platform': '3', Accept: 'application/json', 'User-Agent': 'Mozilla/5.0' };

// joymee hudud nomi → darcha region id. BAA/Istanbul hududlari tashlab ketiladi.
const REGION_BY_NAME = new Map(REGIONS.map((r) => [r.name.uz, r.id]));
const DEAL: Record<number, Deal> = { 3: 'sale', 2: 'rent', 1: 'daily' };
const TYPE: Record<number, PropertyType> = { 1: 'apartment', 2: 'land', 3: 'house', 4: 'commercial' };
const REPAIR: Record<number, Condition> = { 1: 'euro', 2: 'cosmetic' };
// id → doim haqiqiy +998XXXXXXXXX telefon (regex va yagonalik uchun). Haqiqiy raqam contact_phone'da saqlanadi.
const synthPhone = (sellerId: number) => `+99888${String(sellerId % 10_000_000).padStart(7, '0')}`;
const clamp = (v: unknown, lo: number, hi: number) => {
  const n = Math.round(Number(v));
  return Number.isFinite(n) && n >= lo && n <= hi ? n : null;
};

async function getJson(url: string) {
  const r = await fetch(url, { headers: HEADERS });
  if (!r.ok) throw new Error(`${url} → ${r.status}`);
  return r.json();
}

const exists = (p: string) => stat(p).then(() => true, () => false);

/** CDN suratini yuklab, webp'ga o'tkazadi (katta + 640px `_s`), `/uploads/joymee/<hash>.webp` qaytaradi. */
async function savePhoto(uploadDir: string, srcUrl: string): Promise<string | null> {
  const hash = createHash('sha1').update(srcUrl).digest('hex');
  const dir = join(uploadDir, 'joymee');
  const big = join(dir, `${hash}.webp`), small = join(dir, `${hash}_s.webp`);
  const rel = `/uploads/joymee/${hash}.webp`;
  if ((await exists(big)) && (await exists(small))) return rel;
  try {
    const r = await fetch(srcUrl, { headers: { 'User-Agent': HEADERS['User-Agent'] } });
    if (!r.ok) return null;
    const buf = Buffer.from(await r.arrayBuffer());
    await mkdir(dir, { recursive: true });
    const img = sharp(buf, { limitInputPixels: 60_000_000 }).autoOrient();
    await img.clone().resize({ width: 1600, height: 1600, fit: 'inside', withoutEnlargement: true }).webp({ quality: 80 }).toFile(big);
    await img.clone().resize(640).webp({ quality: 80 }).toFile(small);
    return rel;
  } catch {
    return null;
  }
}

export async function seedJoymee(db: Db, target = 60): Promise<number> {
  const uploadDir = resolve(process.env.UPLOAD_DIR ?? 'uploads');
  const sellers = new Map<number, number>(); // joymee seller id → darcha user id
  // id'siz olingan eski importni tozalaymiz (bir marta); kuzatilganlari qoladi va qayta olinmaydi.
  await db.query(`delete from listings where user_id in (select id from users where phone like '+99888%')
    and id not in (select listing_id from joymee_listings)`);
  // Avval olingan e'lonlar qayta olinmaydi: faqat yangilarini qo'shamiz (incremental).
  const seen = new Set((await db.query<{ joymee_id: number }>('select joymee_id from joymee_listings')).rows.map((r) => Number(r.joymee_id)));
  let imported = 0;

  await db.tx(async (q) => {
    const user = async (s: { id: number; first_name?: string; last_name?: string; username?: string; bio?: string }) => {
      const hit = sellers.get(s.id);
      if (hit) return hit;
      const name = [s.first_name, s.last_name].filter(Boolean).join(' ').trim() || s.username || 'joymee';
      const { rows } = await q.query<{ id: number }>(
        `insert into users(phone, name, about, verified_at) values ($1,$2,$3,now())
           on conflict (phone) do update set name = excluded.name returning id`,
        [synthPhone(s.id), name, s.bio || null]);
      sellers.set(s.id, rows[0]!.id);
      return rows[0]!.id;
    };

    // joymee region id'lari darcha'nikidan boshqa, shuning uchun filtrsiz ro'yxatni varaqlab, har e'lonni nom orqali bog'laymiz.
    let page = 1;
    while (imported < target) {
      {
        const list = (await getJson(`${API}/announcement/?page=${page}`).catch(() => null)) as { results?: { id: number }[]; total_pages?: number } | null;
        if (!list?.results?.length) break;
        for (const row of list.results) {
          if (imported >= target) break;
          if (seen.has(row.id)) continue; // allaqachon olingan — detal ham so'ramaymiz
          const d = (await getJson(`${API}/announcement/${row.id}/`).catch(() => null)) as any;
          if (!d) continue;
          const regionId = REGION_BY_NAME.get(d.region?.name);
          const price = Math.round(Number(d.pricing?.price));
          if (!regionId || !(price > 0)) continue; // darcha'da yo'q hudud yoki narxsiz e'lon — o'tkazib yuboramiz

          const region = REGIONS.find((r) => r.id === regionId)!;
          const district = region.districts.find((x) => x.name.uz === d.district?.name);
          const det = d.detail ?? {};
          const uid = await user(d.seller ?? d.created_by ?? { id: row.id });
          const area = Number(det.area_m2);
          // media elementi — ba'zan matn (url), ba'zan { file: { url } } ko'rinishida
          const urls = (d.media ?? []).map((m: any) => (typeof m === 'string' ? m : m?.file?.url)).filter(Boolean).slice(0, 6);
          const photos = (await Promise.all(urls.map((u: string) => savePhoto(uploadDir, u)))).filter(Boolean) as string[];

          const { rows } = await q.query<{ id: number }>(
            `insert into listings(user_id, deal, type, title, description, price, currency, area, rooms, floor, floors, condition, amenities, mortgage, by_owner,
               region_id, district_id, address, lat, lng, contact_phone, status, views, published_at, bumped_at, expires_at, created_at)
             values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,'{}',$13,$14,$15,$16,$17,$18,$19,$20,'active',$21,$22,$22,$23,$22) returning id`,
            [uid, DEAL[d.deal_type] ?? 'sale', TYPE[d.property_type] ?? 'apartment', String(d.title || "E'lon").slice(0, 200), String(d.description || ''),
              price, d.pricing?.currency === 1 ? 'uzs' : 'usd', area > 0 ? area : null, clamp(det.room_quantity, 1, 50),
              clamp(det.floor_number, -2, 100), clamp(det.floors_count, 1, 100), REPAIR[det.repair] ?? (det.repair ? 'needs' : null),
              !!d.mortgage_available, d.advertiser_type === 1, regionId, district?.id ?? null, d.address_line || null,
              d.location?.latitude ?? null, d.location?.longitude ?? null, d.phone_number || null, d.stats?.views ?? 0,
              d.ads_at ? new Date(d.ads_at) : new Date(), new Date(Date.now() + 30 * 86_400_000)]);
          for (const [i, url] of photos.entries()) await q.query('insert into listing_photos(listing_id, url, position) values ($1,$2,$3)', [rows[0]!.id, url, i]);
          await q.query('insert into joymee_listings(joymee_id, listing_id) values ($1,$2) on conflict do nothing', [row.id, rows[0]!.id]);
          seen.add(row.id);
          imported++;
        }
        if (page >= (list.total_pages ?? 1)) break;
        page++;
      }
    }
  });
  return imported;
}

import type { FastifyRequest } from 'fastify';
import { z } from 'zod';
import {
  AMENITIES, CONDITIONS, CURRENCIES, DEALS, LISTING_STATUSES, PROPERTY_TYPES, REPORT_REASONS,
  type Facade, type InterestedPerson, type Listing, type ListingCard, type MapPoint, type Page, type SavedSearch,
} from '../../../shared/types.ts';
import type { Route } from '../app.ts';
import type { Q, Row } from '../db.ts';
import { requireUser } from '../lib/auth.ts';
import { HttpError, conflict, idParam, notFound, pageQuery, parse, phoneSchema, photoSchema, text } from '../lib/http.ts';
import { dropPhotos, readUpload, savePhoto } from '../lib/images.ts';
import { countNew } from '../lib/jobs.ts';
import { LISTING_COLUMNS, Params, SELLER_COLUMNS, deleteListing, findListing, listingQuery, orderBy, publicFilter, toCard, toListing } from '../lib/listings.ts';

const FREE_LIMIT = 5;
const MAX_SEARCHES = 30;

const listingInput = z.object({
  deal: z.enum(DEALS), type: z.enum(PROPERTY_TYPES), title: text(120, 5), description: text(5000),
  price: z.int().positive().max(1e13), currency: z.enum(CURRENCIES),
  area: z.number().positive().max(1e7).nullish(), rooms: z.int().min(1).max(50).nullish(),
  floor: z.int().min(-2).max(100).nullish(), floors: z.int().min(1).max(100).nullish(), condition: z.enum(CONDITIONS).nullish(),
  amenities: z.array(z.enum(AMENITIES)).transform((a) => [...new Set(a)]), mortgage: z.boolean(), byOwner: z.boolean(),
  regionId: z.int32(), districtId: z.int32().nullish(), address: text(200).nullish(),
  lat: z.number().min(-90).max(90).nullish(), lng: z.number().min(-180).max(180).nullish(), contactPhone: phoneSchema.nullish(),
  photos: z.array(photoSchema).min(1, 'required').max(20, 'too_many'), draft: z.boolean().optional(),
});
type Input = z.infer<typeof listingInput>;

const COLUMN = {
  deal: 'deal', type: 'type', title: 'title', description: 'description', price: 'price', currency: 'currency', area: 'area', rooms: 'rooms',
  floor: 'floor', floors: 'floors', condition: 'condition', amenities: 'amenities', mortgage: 'mortgage', byOwner: 'by_owner',
  regionId: 'region_id', districtId: 'district_id', address: 'address', lat: 'lat', lng: 'lng', contactPhone: 'contact_phone',
} satisfies Record<Exclude<keyof Input, 'photos' | 'draft'>, string>;
const FIELDS = Object.keys(COLUMN) as (keyof typeof COLUMN)[];

async function checkPlace(q: Q, l: Pick<Input, 'regionId' | 'districtId' | 'floor' | 'floors'>) {
  const { rows: [g] } = await q.query(
    `select exists (select 1 from regions where id = $1::int) region,
       $2::int is null or exists (select 1 from districts where id = $2::int and region_id = $1::int) district`, [l.regionId, l.districtId ?? null]);
  const fields: Record<string, string> = {};
  if (!g!.region) fields.regionId = 'unknown';
  else if (!g!.district) fields.districtId = 'unknown';
  if (l.floor != null && l.floors != null && l.floor > l.floors) fields.floor = 'too_high';
  if (Object.keys(fields).length) throw new HttpError(422, 'invalid', "Ma'lumotlarni tekshiring", fields);
}

/** Tranzaksiya ichida chaqiring: foydalanuvchi qatori qulflanadi, parallel so'rovlar chegaradan oshib ketolmaydi. */
async function checkLimit(q: Q, userId: number) {
  await q.query('select 1 from users where id = $1 for update', [userId]);
  const { rows: [r] } = await q.query(
    `select (select count(*) from listings where user_id = $1 and status in ('active','pending')) used,
       coalesce((select p.listing_limit from subscriptions s join plans p on p.code = s.plan_code where s.user_id = $1 and s.expires_at > now()), $2::int) max`,
    [userId, FREE_LIMIT]);
  if (r!.used >= r!.max) throw conflict('listing_limit', `Bir vaqtda ${r!.max} tagacha e'lon joylash mumkin. Keraksizini arxivlang yoki kattaroq tarifga o'ting`);
}

// shortcut: yuklanib, birorta e'longa qo'shilmagan suratlar diskda qoladi; joy muammo bo'lsa, egasiz fayllarni tozalaydigan ish qo'shing.
async function setPhotos(q: Q, id: number, photos: string[]) {
  await q.query('delete from listing_photos where listing_id = $1', [id]);
  await q.query('insert into listing_photos(listing_id, url, position) select $1, t.url, t.n from unnest($2::text[]) with ordinality t(url, n)', [id, photos]);
}

/** Cheklov odamga bog'lanadi: bitta mobil IP ortida yuzlab foydalanuvchi bo'lishi mumkin. */
const limited = (max: number, timeWindow = '1 minute') => ({
  config: { rateLimit: { max, timeWindow, keyGenerator: (req: FastifyRequest) => (req.user ? `u${req.user.id}` : req.ip) } },
});
const FIRST_PHOTO = '(select lp.url from listing_photos lp where lp.listing_id = l.id order by lp.position limit 1)';

const searchInput = z.object({
  name: text(80, 1), notify: z.boolean().optional(),
  query: z.record(z.string(), z.string().max(200)).transform((v) => {
    // Faqat bizning filtrlar saqlanadi va ular hoziroq tekshiriladi: keyin bu so'rovni fon ishi bajaradi.
    const query = Object.fromEntries(Object.entries(v).filter(([k]) => Object.hasOwn(listingQuery.shape, k) && k !== 'page' && k !== 'limit'));
    parse(listingQuery, query);
    return query;
  }),
});

export const listingRoutes: Route = (app, db) => {
  /** order `p`ga parametr qo'shishi mumkin, sanoq esa faqat shart parametrlari bilan ishlaydi. */
  const cards = async (where: string, p: Params, order: (p: Params) => string, f: { page: number; limit: number }, me = 0): Promise<Page<ListingCard>> => {
    const count = db.query(`select count(*) n from listings l where ${where}`, [...p.values]);
    const items = db.query(
      `select ${LISTING_COLUMNS(p.add(me))} from listings l where ${where} order by ${order(p)} limit ${p.add(f.limit)} offset ${p.add((f.page - 1) * f.limit)}`, p.values);
    const [{ rows: [c] }, { rows }] = await Promise.all([count, items]);
    return { items: rows.map(toCard), total: c!.n, page: f.page, limit: f.limit };
  };

  app.get('/api/listings', async (req) => {
    const f = parse(listingQuery, req.query), p = new Params();
    const { where, usd } = await publicFilter(db, f, p);
    return cards(where, p, (p) => orderBy(f.sort, usd, p), f, req.user?.id);
  });

  app.get('/api/listings/map', async (req): Promise<{ points: MapPoint[]; total: number }> => {
    const p = new Params();
    const { where } = await publicFilter(db, parse(listingQuery, req.query), p);
    const { rows } = await db.query(
      `select l.id, l.lat, l.lng, l.price, l.currency, (l.vip_until > now()) is true vip, count(*) over () total from listings l
       where ${where} and l.lat is not null and l.lng is not null order by vip desc, l.bumped_at desc nulls last limit 2000`, p.values);
    return { points: rows.map(({ total, ...point }) => point as MapPoint), total: rows[0]?.total ?? 0 };
  });

  app.get('/api/facade', async (req): Promise<Facade> => {
    const p = new Params();
    const { where } = await publicFilter(db, parse(listingQuery, req.query), p);
    // Har qavatdan navbat bilan olinadi, aks holda fasad bitta ommabop qavat bilan to'lib qoladi.
    const { rows } = await db.query(
      `with w as (
         select l.id, l.title, l.price, l.currency, l.rooms, l.area, l.floor, l.bumped_at, v.vip, count(*) over () total,
           row_number() over (partition by l.floor, v.vip order by l.bumped_at desc nulls last, l.id desc) turn
         from listings l cross join lateral (select (l.vip_until > now()) is true vip) v where ${where})
       select l.id, l.title, l.price, l.currency, l.rooms, l.area, l.floor, l.vip, l.total, ${FIRST_PHOTO} photo
       from w l order by l.vip desc, l.turn, l.bumped_at desc nulls last, l.id desc limit 70`, p.values);
    return { total: rows[0]?.total ?? 0, windows: rows.map(({ total, ...w }) => w as Facade['windows'][number]) };
  });

  app.get('/api/listings/counts', async (req) => {
    const p = new Params();
    const { where } = await publicFilter(db, parse(listingQuery.pick({ region: true }), req.query), p);
    const { rows } = await db.query(`select l.region_id, l.district_id, count(*) n from listings l where ${where} group by 1, 2`, p.values);
    const byDistrict: Record<string, number> = {}, byRegion: Record<string, number> = {};
    for (const r of rows) {
      byRegion[r.region_id] = (byRegion[r.region_id] ?? 0) + r.n;
      if (r.district_id) byDistrict[r.district_id] = r.n;
    }
    return { byDistrict, byRegion };
  });

  /** Ommaga ochiq yoki so'rovchining o'ziniki; admin hammasini ko'radi. Boshqasi 404 — mavjudligi ham bildirilmaydi. */
  const reach = async (req: FastifyRequest) => {
    const p = new Params(), id = p.add(idParam(req));
    const { where } = await publicFilter(db, {}, p);
    const { rows: [l] } = await db.query(
      `select l.id, l.user_id, coalesce(l.contact_phone, u.phone) phone from listings l join users u on u.id = l.user_id
       where l.id = ${id} and ((${where}) or l.user_id = ${p.add(req.user?.id ?? 0)} or ${p.add(req.user?.role === 'admin')}::boolean)`, p.values);
    if (!l) throw notFound("E'lon");
    return l;
  };
  const load = async (id: number, me?: number): Promise<Listing> => {
    const l = await findListing(db, id, me);
    if (!l) throw notFound("E'lon");
    const { userId, ...listing } = l;
    return listing;
  };

  app.get('/api/listings/:id', async (req) => load((await reach(req)).id, req.user?.id));

  app.post('/api/listings/:id/view', limited(60), async (req) => {
    const l = await reach(req);
    if (l.user_id !== req.user?.id) await db.query('update listings set views = views + 1 where id = $1', [l.id]);
    return { ok: true };
  });

  app.get('/api/listings/:id/similar', async (req): Promise<ListingCard[]> => {
    const l = await load((await reach(req)).id), p = new Params();
    const { where } = await publicFilter(db, {
      deal: l.deal, type: l.type, region: l.regionId, currency: l.currency, priceFrom: l.price * 0.6, priceTo: l.price * 1.6,
    }, p);
    const { rows } = await db.query(
      `select ${LISTING_COLUMNS(p.add(req.user?.id ?? 0))} from listings l where ${where} and l.id <> ${p.add(l.id)}
       order by (l.district_id = ${p.add(l.districtId)}::int) is true desc, (l.rooms = ${p.add(l.rooms)}::int) is true desc, l.bumped_at desc nulls last limit 8`, p.values);
    return rows.map(toCard);
  });

  app.post('/api/listings/:id/phone', limited(10), async (req) => {
    const me = requireUser(req), l = await reach(req);
    if (l.user_id !== me.id) await db.query(`insert into interests(listing_id, user_id, kind) values ($1,$2,'phone') on conflict do nothing`, [l.id, me.id]);
    return { phone: l.phone };
  });

  app.post('/api/listings/:id/report', limited(5, '1 hour'), async (req) => {
    const b = parse(z.object({ reason: z.enum(REPORT_REASONS), body: text(1000).nullish() }), req.body);
    const l = await reach(req);
    await db.query('insert into reports(listing_id, user_id, reason, body) values ($1,$2,$3,$4)', [l.id, req.user?.id ?? null, b.reason, b.body || null]);
    return { ok: true };
  });

  app.post('/api/listings', limited(60, '1 hour'), async (req) => {
    const me = requireUser(req), b = parse(listingInput, req.body);
    const id = await db.tx(async (q) => {
      await checkPlace(q, b);
      if (!b.draft) await checkLimit(q, me.id);
      const { rows: [r] } = await q.query(
        `insert into listings(user_id, status, ${FIELDS.map((k) => COLUMN[k]).join(', ')}) values ($1, $2, ${FIELDS.map((_, i) => `$${i + 3}`).join(', ')}) returning id`,
        [me.id, b.draft ? 'draft' : 'pending', ...FIELDS.map((k) => b[k] ?? null)]);
      await setPhotos(q, r!.id, b.photos);
      return r!.id as number;
    });
    return load(id, me.id);
  });

  app.patch('/api/listings/:id', async (req) => {
    const me = requireUser(req), id = idParam(req), b = parse(listingInput.partial(), req.body), admin = me.role === 'admin';
    const replaced = await db.tx(async (q) => {
      const { rows: [l] } = await q.query('select * from listings where id = $1 and (user_id = $2 or $3::boolean) for update', [id, me.id, admin]);
      if (!l) throw notFound("E'lon");
      const { rows: photos } = await q.query('select url from listing_photos where listing_id = $1 order by position', [id]);

      // Veb forma hamma maydonni qaytaradi, shuning uchun yuborilgani emas, haqiqatan o'zgargani hisobga olinadi.
      const differs = (a: unknown, c: unknown) => a !== undefined && JSON.stringify(a) !== JSON.stringify(c);
      const changed = FIELDS.filter((k) => differs(b[k], l[COLUMN[k]]));
      const newPhotos = differs(b.photos, photos.map((r) => r.url));
      const edited = newPhotos || changed.some((k) => k !== 'price' && k !== 'currency');

      if (edited) {
        const now = (k: 'districtId' | 'floor' | 'floors') => (b[k] === undefined ? l[COLUMN[k]] : b[k]);
        await checkPlace(q, { regionId: b.regionId ?? l.region_id, districtId: now('districtId'), floor: now('floor'), floors: now('floors') });
      }
      const p = new Params();
      const set = changed.map((k) => `${COLUMN[k]} = ${p.add(b[k])}`);
      if (!admin) {
        const resubmit = (l.status === 'rejected' && (edited || changed.length > 0)) || (l.status === 'draft' && b.draft === false);
        if (resubmit) await checkLimit(q, l.user_id);
        if (resubmit || (l.status === 'active' && edited)) set.push(`status = 'pending'`, 'reject_reason = null');
        // Muddati o'tib yopilgan e'lonni tahrirlab, keyin 'renew' bilan moderatsiyasiz qaytarib bo'lmasin.
        if (l.status === 'archived' && edited) set.push('expires_at = null');
      }
      if (newPhotos) await setPhotos(q, id, b.photos!);
      if (set.length || newPhotos) await q.query(`update listings set ${[...set, 'updated_at = now()'].join(', ')} where id = ${p.add(id)}`, p.values);
      return newPhotos ? photos.map((r) => r.url as string) : [];
    });
    if (replaced.length) await dropPhotos(db, replaced);
    return { ok: true };
  });

  app.post('/api/listings/:id/status', async (req) => {
    const me = requireUser(req), id = idParam(req);
    const { action } = parse(z.object({ action: z.enum(['publish', 'archive', 'renew']) }), req.body);
    await db.tx(async (q) => {
      const { rows: [l] } = await q.query(
        `select status, published_at is not null and expires_at < now() expired from listings where id = $1 and user_id = $2 for update`, [id, me.id]);
      if (!l) throw notFound("E'lon");
      const set = (sql: string) => q.query(`update listings set ${sql}, updated_at = now() where id = $1`, [id]);

      if (action === 'archive') {
        // expires_at o'chadi: 'renew' faqat muddati o'tgani uchun yopilganlarga tegishli, qo'lda yopilgani esa qayta tekshiruvdan o'tadi.
        if (l.status !== 'archived') await set(`status = 'archived', expires_at = null`);
      } else if (action === 'publish' && (l.status === 'draft' || l.status === 'archived')) {
        await checkLimit(q, me.id);
        await set(`status = 'pending', reject_reason = null`);
      } else if (action === 'renew' && (l.status === 'active' || (l.status === 'archived' && l.expired))) {
        if (l.status === 'archived') await checkLimit(q, me.id);
        // 60 kundan oshmaydi: tugmani ketma-ket bosib, e'lonni yillab ochiq qoldirib bo'lmaydi.
        await set(`status = 'active', expires_at = least(greatest(expires_at, now()) + interval '30 days', now() + interval '60 days')`);
      } else {
        throw conflict('bad_status', "E'lonning hozirgi holatida bu amalni bajarib bo'lmaydi");
      }
    });
    return { ok: true };
  });

  app.delete('/api/listings/:id', async (req) => {
    await deleteListing(db, idParam(req), requireUser(req).id);
    return { ok: true };
  });

  app.get('/api/me/listings', async (req) => {
    const me = requireUser(req), p = new Params();
    const f = parse(pageQuery.extend({ status: z.enum(LISTING_STATUSES).optional() }), req.query);
    const where = `l.user_id = ${p.add(me.id)}${f.status ? ` and l.status = ${p.add(f.status)}` : ''}`;
    const { rows: [c] } = await db.query('select count(*) n from listings l where ' + where, p.values);
    const { rows } = await db.query(
      `select ${LISTING_COLUMNS(p.add(me.id))}, ${SELLER_COLUMNS} from listings l join users u on u.id = l.user_id where ${where}
       order by l.id desc limit ${p.add(f.limit)} offset ${p.add((f.page - 1) * f.limit)}`, p.values);
    return { items: rows.map(toListing), total: c!.n as number, page: f.page, limit: f.limit } satisfies Page<Listing>;
  });

  app.get('/api/me/interested', async (req): Promise<InterestedPerson[]> => {
    const { rows } = await db.query(
      `select l.id, l.title, ${FIRST_PHOTO} photo, u.id uid, u.name, u.avatar, i.kind, i.created_at
       from interests i join listings l on l.id = i.listing_id join users u on u.id = i.user_id
       where l.user_id = $1 order by i.created_at desc limit 100`, [requireUser(req).id]);
    return rows.map((r) => ({
      listing: { id: r.id, title: r.title, photo: r.photo }, person: { id: r.uid, name: r.name ?? 'Foydalanuvchi', avatar: r.avatar }, kind: r.kind, at: r.created_at,
    }));
  });

  app.get('/api/me/favorites', async (req) => {
    const me = requireUser(req), p = new Params(), f = parse(pageQuery, req.query);
    const { where } = await publicFilter(db, {}, p);
    const mine = p.add(me.id);
    return cards(`${where} and l.id in (select listing_id from favorites where user_id = ${mine})`, p,
      () => `(select fv.created_at from favorites fv where fv.listing_id = l.id and fv.user_id = ${mine}) desc, l.id desc`, f, me.id);
  });
  app.put('/api/me/favorites/:id', async (req) => {
    const me = requireUser(req), l = await reach(req);
    await db.tx(async (q) => {
      await q.query('insert into favorites(user_id, listing_id) values ($1,$2) on conflict do nothing', [me.id, l.id]);
      if (l.user_id !== me.id) await q.query(`insert into interests(listing_id, user_id, kind) values ($1,$2,'favorite') on conflict do nothing`, [l.id, me.id]);
    });
    return { ok: true };
  });
  app.delete('/api/me/favorites/:id', async (req) => {
    const me = requireUser(req), id = idParam(req);
    await db.tx(async (q) => {
      await q.query('delete from favorites where user_id = $1 and listing_id = $2', [me.id, id]);
      await q.query(`delete from interests where user_id = $1 and listing_id = $2 and kind = 'favorite'`, [me.id, id]);
    });
    return { ok: true };
  });

  const toSearch = async (s: Row): Promise<SavedSearch> => ({
    id: s.id, name: s.name, query: s.query, notify: s.notify, newCount: await countNew(db, s, 'seen_at'), createdAt: s.created_at,
  });
  app.get('/api/me/searches', async (req) => {
    const { rows } = await db.query('select * from saved_searches where user_id = $1 order by id desc', [requireUser(req).id]);
    return Promise.all(rows.map(toSearch));
  });
  app.post('/api/me/searches', async (req) => {
    const me = requireUser(req), b = parse(searchInput, req.body);
    const { rows: [s] } = await db.query(
      `insert into saved_searches(user_id, name, query, notify) select $1::bigint, $2, $3::jsonb, $4::boolean
       where (select count(*) from saved_searches where user_id = $1::bigint) < $5::int returning *`, [me.id, b.name, JSON.stringify(b.query), b.notify ?? true, MAX_SEARCHES]);
    if (!s) throw conflict('search_limit', `${MAX_SEARCHES} tagacha qidiruv saqlash mumkin. Keraksizini o'chiring`);
    return toSearch(s);
  });
  app.patch('/api/me/searches/:id', async (req) => {
    const me = requireUser(req), b = parse(searchInput.partial(), req.body);
    const { count } = await db.query(
      // Xabar endi yoqilsa yoki filtr almashsa, hisob shu paytdan boshlanadi: eski e'lonlar yangi deb yuborilmaydi.
      `update saved_searches set name = coalesce($3, name), query = coalesce($4::jsonb, query), notify = coalesce($5::boolean, notify),
         notified_at = case when $4::jsonb is not null or ($5::boolean and not notify) then now() else notified_at end
       where id = $1 and user_id = $2 returning id`,
      [idParam(req), me.id, b.name ?? null, b.query ? JSON.stringify(b.query) : null, b.notify ?? null]);
    if (!count) throw notFound('Qidiruv');
    return { ok: true };
  });
  app.delete('/api/me/searches/:id', async (req) => {
    const { count } = await db.query('delete from saved_searches where id = $1 and user_id = $2 returning id', [idParam(req), requireUser(req).id]);
    if (!count) throw notFound('Qidiruv');
    return { ok: true };
  });
  app.post('/api/me/searches/:id/seen', async (req) => {
    const me = requireUser(req), id = idParam(req);
    await db.tx(async (q) => {
      const { count } = await q.query('update saved_searches set seen_at = now(), notified_at = now() where id = $1 and user_id = $2 returning id', [id, me.id]);
      if (!count) throw notFound('Qidiruv');
      // Xabari o'qilmagan qidiruvga yangisi yuborilmaydi (jobs.ts), shuning uchun qidiruvni ochish uni ham o'qilgan qiladi.
      await q.query(
        `update notifications set read_at = now() where user_id = $1 and type = 'saved_search' and read_at is null and (data->>'searchId')::bigint = $2`, [me.id, id]);
    });
    return { ok: true };
  });

  app.post('/api/uploads', limited(120, '10 minutes'), async (req) => {
    requireUser(req);
    return { url: await savePhoto(await readUpload(req)) };
  });
};

import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { z } from 'zod';
import {
  ARTICLE_CATEGORIES, LEAD_KINDS, LEAD_STATUSES, LISTING_STATUSES, type AdminReport, type AdminStats, type AdminUser, type Article, type Lead, type ListingStatus,
} from '../../../shared/types.ts';
import type { Route } from '../app.ts';
import type { Q, Row } from '../db.ts';
import { env } from '../env.ts';
import { requireAdmin } from '../lib/auth.ts';
import { notify } from '../lib/events.ts';
import { conflict, idParam, notFound, pageQuery, parse, photoSchema, text } from '../lib/http.ts';
import { post } from '../lib/ledger.ts';
import { LISTING_COLUMNS, Params, SELLER_COLUMNS, deleteListing, toListing } from '../lib/listings.ts';
import { VERIFICATIONS, VERIFICATION_COLUMNS, paged, privateKey, toArticle, toVerification } from './content.ts';

const REPORT_STATUSES = ['open', 'resolved', 'dismissed'] as const;
const ROLES = ['user', 'agent', 'admin'] as const;
const search = z.string().trim().max(100).optional();
const like = (s: string) => `%${s.replace(/[\\%_]/g, '\\$&')}%`;
/** Telefon ekranda "+998 90 123 45 67" ko'rinishida turadi va qidiruvga shunday nusxalanadi. */
const likePhone = (s: string) => like(/^[+\d\s()-]*\d[+\d\s()-]*$/.test(s) ? s.replace(/[^+\d]/g, '') : s);

const l10nText = (max: number) => z.object({ uz: text(max, 1), ru: text(max, 1), en: text(max, 1) });
const articleInput = z.object({
  slug: z.string().max(120).regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'slug'), category: z.enum(ARTICLE_CATEGORIES),
  title: l10nText(200), summary: l10nText(500), body: l10nText(50_000), cover: photoSchema.nullable(), published: z.boolean(),
});

const toLead = (r: Row): Lead => ({
  id: r.id, kind: r.kind, intent: r.intent, propertyType: r.property_type, regionId: r.region_id, districtId: r.district_id, amount: r.amount, currency: r.currency,
  downPayment: r.down_payment, name: r.name, phone: r.phone, comment: r.comment, status: r.status, createdAt: r.created_at,
});
const toReport = (r: Row): AdminReport => ({
  id: r.id, listing: { id: r.listing_id, title: r.title, status: r.listing_status }, reporter: r.user_id ? { id: r.user_id, name: r.reporter_name } : null,
  reason: r.reason, body: r.body, status: r.status, createdAt: r.created_at,
});
const toUser = (r: Row): AdminUser => ({
  id: r.id, phone: r.phone, name: r.name, role: r.role, balance: r.balance, verified: !!r.verified_at, blocked: !!r.blocked_at, listings: r.listings, createdAt: r.created_at,
});
const toAdminArticle = (r: Row): Article & { published: boolean } => ({ ...toArticle(r), published: !!r.published_at });

/** expires_at o'chadi: aks holda muddati o'tgach, egasi 'renew' bilan e'lonni tekshiruvsiz qaytarib qo'yadi. */
const archive = (q: Q, column: 'id' | 'user_id', id: number) =>
  q.query(`update listings set status = 'archived', expires_at = null, updated_at = now() where ${column} = $1 and status = 'active'`, [id]);

async function lockListing(q: Q, id: number, allowed: ListingStatus[]) {
  const { rows: [l] } = await q.query(
    'select l.id, l.user_id, l.title, l.status, l.updated_at, u.blocked_at from listings l join users u on u.id = l.user_id where l.id = $1 for update of l', [id]);
  if (!l) throw notFound("E'lon");
  if (!allowed.includes(l.status)) throw conflict('wrong_status', "E'lonning hozirgi holatida bu amal mumkin emas");
  return l;
}

async function loadArticle(q: Q, id: number) {
  const { rows: [r] } = await q.query('select * from articles where id = $1', [id]);
  if (!r) throw notFound('Maqola');
  return toAdminArticle(r);
}
/** id null bo'lsa — yangi maqola. Ustun nomlari shu yerdagi ro'yxatdan, qiymatlar parametr orqali. */
async function saveArticle(q: Q, id: number | null, b: Partial<z.infer<typeof articleInput>>) {
  const p = new Params();
  const cols: [string, string][] = [];
  for (const k of ['slug', 'category', 'cover'] as const) if (b[k] !== undefined) cols.push([k, p.add(b[k])]);
  for (const k of ['title', 'summary', 'body'] as const) {
    const v = b[k];
    if (v) for (const loc of ['uz', 'ru', 'en'] as const) cols.push([`${k}_${loc}`, p.add(v[loc])]);
  }
  // Qayta saqlash birinchi nashr sanasini o'zgartirmaydi.
  if (b.published !== undefined) cols.push(['published_at', !b.published ? 'null' : id ? 'coalesce(published_at, now())' : 'now()']);
  if (id && !cols.length) return loadArticle(q, id);
  if (id) cols.push(['updated_at', 'now()']);
  const { rows: [r] } = await q.query(
    id ? `update articles set ${cols.map(([c, v]) => `${c} = ${v}`).join(', ')} where id = ${p.add(id)} returning *`
      : `insert into articles(${cols.map(([c]) => c).join(', ')}) values (${cols.map(([, v]) => v).join(', ')}) returning *`, p.values,
  ).catch((e) => { throw e.code === '23505' ? conflict('slug_taken', 'Bunday manzilli maqola bor') : e; });
  if (!r) throw notFound('Maqola');
  return toAdminArticle(r);
}

export const adminRoutes: Route = (root, db) => void root.register(async (app) => {
  app.addHook('onRequest', async (req) => void requireAdmin(req));

  app.get('/stats', async (): Promise<AdminStats> => {
    const { rows: [s] } = await db.query(
      `select (select count(*) from users) users, (select count(*) from users where role = 'agent') agents,
         (select count(*) from listings where status = 'active') active, (select count(*) from listings where status = 'pending') pending,
         (select count(*) from reports where status = 'open') "openReports", (select count(*) from leads where status = 'new') "newLeads",
         (select count(*) from verifications where status = 'pending') "pendingVerifications",
         (select coalesce(sum(amount), 0)::bigint from payments where state = 'paid' and paid_at > now() - interval '30 days') "revenue30d"`);
    const perDay = (table: 'listings' | 'users') =>
      `(select (created_at at time zone 'Asia/Tashkent')::date d, count(*) n from ${table} where created_at > now() - interval '31 days' group by 1) ${table}`;
    const { rows: daily } = await db.query(
      `select to_char(d, 'YYYY-MM-DD') "day", coalesce(listings.n, 0) listings, coalesce(users.n, 0) users
       from (select (now() at time zone 'Asia/Tashkent')::date - i d from generate_series(0, 29) i) days
       left join ${perDay('listings')} using (d) left join ${perDay('users')} using (d) order by d`);
    return { ...s, daily } as AdminStats;
  });

  app.get('/listings', async (req) => {
    const f = parse(pageQuery.extend({ status: z.enum(LISTING_STATUSES).optional(), q: search }), req.query);
    const p = new Params(), where = ['true'];
    if (f.status) where.push(`l.status = ${p.add(f.status)}`);
    if (f.q) where.push(`(l.title ilike ${p.add(like(f.q))} or l.id::text = ${p.add(f.q)} or u.phone like ${p.add(likePhone(f.q))})`);
    return paged(db, `${LISTING_COLUMNS('0')}, ${SELLER_COLUMNS}`, `listings l join users u on u.id = l.user_id where ${where.join(' and ')}`,
      // Navbat: eng uzoq kutgan birinchi ko'riladi.
      f.status === 'pending' ? 'l.updated_at asc, l.id asc' : 'l.updated_at desc, l.id desc', p, f, toListing);
  });

  app.post('/listings/:id/approve', async (req) => db.tx(async (q) => {
    const { updatedAt } = parse(z.object({ updatedAt: z.iso.datetime().optional() }), req.body);
    const l = await lockListing(q, idParam(req), ['pending', 'rejected']);
    // Moderator ko'rgan nusxa: oraliqda egasi tahrirlagan bo'lsa, ko'rilmagan mazmun e'longa chiqib ketmasin.
    if (updatedAt && new Date(l.updated_at).getTime() !== Date.parse(updatedAt)) throw conflict('changed', "E'lon hozirgina o'zgartirildi. Yangi nusxasini ko'rib chiqing");
    if (l.blocked_at) throw conflict('owner_blocked', "E'lon egasi bloklangan");
    await q.query(
      `update listings set status = 'active', published_at = coalesce(published_at, now()), bumped_at = coalesce(bumped_at, now()),
         expires_at = now() + interval '30 days', reject_reason = null, updated_at = now() where id = $1`, [l.id]);
    await notify(q, l.user_id, 'listing_approved', { listingId: l.id, title: l.title });
    return { ok: true };
  }));

  app.post('/listings/:id/reject', async (req) => {
    const { reason } = parse(z.object({ reason: text(500, 3) }), req.body);
    return db.tx(async (q) => {
      const l = await lockListing(q, idParam(req), ['pending', 'active']);
      await q.query(`update listings set status = 'rejected', reject_reason = $2, updated_at = now() where id = $1`, [l.id, reason]);
      await notify(q, l.user_id, 'listing_rejected', { listingId: l.id, title: l.title, reason });
      return { ok: true };
    });
  });

  app.delete('/listings/:id', async (req) => {
    await deleteListing(db, idParam(req), null);
    return { ok: true };
  });

  app.get('/users', async (req) => {
    const f = parse(pageQuery.extend({ role: z.enum(ROLES).optional(), q: search }), req.query);
    const p = new Params(), where = ['true'];
    if (f.role) where.push(`u.role = ${p.add(f.role)}`);
    if (f.q) where.push(`(u.name ilike ${p.add(like(f.q))} or u.phone like ${p.add(likePhone(f.q))})`);
    return paged(db, 'u.*, (select count(*) from listings l where l.user_id = u.id) listings', `users u where ${where.join(' and ')}`, 'u.id desc', p, f, toUser);
  });

  app.patch('/users/:id', async (req) => {
    const id = idParam(req);
    const b = parse(z.object({ role: z.enum(ROLES), blocked: z.boolean(), verified: z.boolean() }).partial(), req.body);
    if (id === req.user!.id && (b.blocked || (b.role && b.role !== 'admin'))) throw conflict('self_change', "O'zingizni bloklay yoki adminlikdan chiqara olmaysiz");
    return db.tx(async (q) => {
      const { count } = await q.query(
        `update users set role = coalesce($2, role),
           blocked_at = case when $3::boolean is null then blocked_at when $3 then coalesce(blocked_at, now()) end,
           verified_at = case when $4::boolean is null then verified_at when $4 then coalesce(verified_at, now()) end
         where id = $1 returning id`, [id, b.role ?? null, b.blocked ?? null, b.verified ?? null]);
      if (!count) throw notFound('Foydalanuvchi');
      if (b.blocked) {
        await q.query('delete from sessions where user_id = $1', [id]);
        await archive(q, 'user_id', id);
      }
      return { ok: true };
    });
  });

  app.post('/users/:id/balance', async (req) => {
    const id = idParam(req);
    const b = parse(z.object({ amount: z.number().int().min(-50_000_000).max(50_000_000).refine((n) => n !== 0, 'zero'), note: text(300, 3) }), req.body);
    return db.tx(async (q) => {
      if (!(await q.query('select 1 from users where id = $1', [id])).count) throw notFound('Foydalanuvchi');
      await post(q, id, b.amount, 'adjust', b.note, null, requireAdmin(req).id);
      return { ok: true };
    });
  });

  app.get('/reports', async (req) => {
    const f = parse(pageQuery.extend({ status: z.enum(REPORT_STATUSES).optional() }), req.query);
    const p = new Params();
    return paged(db, 'r.*, l.title, l.status listing_status, u.name reporter_name',
      `reports r join listings l on l.id = r.listing_id left join users u on u.id = r.user_id where ${f.status ? `r.status = ${p.add(f.status)}` : 'true'}`,
      'r.id desc', p, f, toReport);
  });

  app.patch('/reports/:id', async (req) => {
    const b = parse(z.object({ status: z.enum(REPORT_STATUSES), archiveListing: z.boolean().optional() }), req.body);
    return db.tx(async (q) => {
      const { rows: [r] } = await q.query('update reports set status = $2 where id = $1 returning listing_id', [idParam(req), b.status]);
      if (!r) throw notFound('Shikoyat');
      if (b.archiveListing) await archive(q, 'id', r.listing_id);
      return { ok: true };
    });
  });

  app.get('/leads', async (req) => {
    const f = parse(pageQuery.extend({ kind: z.enum(LEAD_KINDS).optional(), status: z.enum(LEAD_STATUSES).optional() }), req.query);
    const p = new Params(), where = ['true'];
    if (f.kind) where.push(`kind = ${p.add(f.kind)}`);
    if (f.status) where.push(`status = ${p.add(f.status)}`);
    return paged(db, '*', `leads where ${where.join(' and ')}`, 'id desc', p, f, toLead);
  });

  app.patch('/leads/:id', async (req) => {
    const { status } = parse(z.object({ status: z.enum(LEAD_STATUSES) }), req.body);
    const { count } = await db.query('update leads set status = $2 where id = $1 returning id', [idParam(req), status]);
    if (!count) throw notFound('Ariza');
    return { ok: true };
  });

  app.get('/verifications', async (req) => {
    const f = parse(pageQuery.extend({ status: z.enum(['pending', 'approved', 'rejected']).optional() }), req.query);
    const p = new Params();
    return paged(db, VERIFICATION_COLUMNS, `${VERIFICATIONS} where ${f.status ? `v.status = ${p.add(f.status)}` : 'true'}`, 'v.id desc', p, f, toVerification);
  });

  app.patch('/verifications/:id', async (req) => {
    const b = parse(z.object({ status: z.enum(['approved', 'rejected']), note: text(500).nullish() }), req.body);
    const note = b.note || null;
    return db.tx(async (q) => {
      const { rows: [v] } = await q.query('select id, user_id, kind, status from verifications where id = $1 for update', [idParam(req)]);
      if (!v) throw notFound('Ariza');
      if (v.status !== 'pending') throw conflict('already_decided', "Bu hujjat allaqachon ko'rib chiqilgan");
      await q.query('update verifications set status = $2, note = $3 where id = $1', [v.id, b.status, note]);
      if (b.status === 'approved') {
        // Faqat oddiy foydalanuvchi rieltorga aylanadi: admin o'z rolini yo'qotmasin.
        await q.query(`update users set verified_at = now(), role = case when $2::boolean and role = 'user' then 'agent' else role end where id = $1`, [v.user_id, v.kind === 'agency']);
      }
      await notify(q, v.user_id, 'verification', { status: b.status, note });
      return { ok: true };
    });
  });

  app.get('/files/:key', async (req, reply) => {
    const { key } = parse(z.object({ key: privateKey }), req.params);
    const buf = await readFile(join(env.uploadDir, 'private', key)).catch((e) => { throw e.code === 'ENOENT' ? notFound('Fayl') : e; });
    return reply.header('cache-control', 'private, no-store').type('image/webp').send(buf);
  });

  app.get('/articles', async (req) => paged(db, '*', 'articles', 'id desc', new Params(), parse(pageQuery, req.query), toAdminArticle));
  app.post('/articles', async (req) => saveArticle(db, null, parse(articleInput.extend({
    cover: photoSchema.nullable().default(null), published: z.boolean().default(false),
  }), req.body)));
  app.get('/articles/:id', async (req) => loadArticle(db, idParam(req)));
  app.patch('/articles/:id', async (req) => saveArticle(db, idParam(req), parse(articleInput.partial(), req.body)));
  app.delete('/articles/:id', async (req) => {
    const { count } = await db.query('delete from articles where id = $1 returning id', [idParam(req)]);
    if (!count) throw notFound('Maqola');
    return { ok: true };
  });
}, { prefix: '/api/admin' });

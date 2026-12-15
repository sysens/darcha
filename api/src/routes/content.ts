import { z } from 'zod';
import {
  ARTICLE_CATEGORIES, CURRENCIES, LEAD_INTENTS, LEAD_KINDS, PROPERTY_TYPES, type Article, type ArticleCard, type Page, type Verification,
} from '../../../shared/types.ts';
import type { Route } from '../app.ts';
import type { Q, Row } from '../db.ts';
import { requireUser } from '../lib/auth.ts';
import { notify } from '../lib/events.ts';
import { HttpError, conflict, l10n, notFound, pageQuery, parse, phoneSchema, text } from '../lib/http.ts';
import { readUpload, savePrivate } from '../lib/images.ts';
import { Params } from '../lib/listings.ts';

/** Yopiq hujjat kaliti: savePrivate() bergan uuid. Yo'l belgilari ('/', '..') o'tmaydi. */
export const privateKey = z.string().regex(/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}\.webp$/, 'file');

/** `from` — "jadval … where …", `p` — undagi parametrlar. */
export async function paged<T>(q: Q, columns: string, from: string, order: string, p: Params, { page, limit }: { page: number; limit: number }, map: (r: Row) => T): Promise<Page<T>> {
  const { rows: [c] } = await q.query(`select count(*) n from ${from}`, p.values);
  const { rows } = await q.query(`select ${columns} from ${from} order by ${order} limit ${p.add(limit)} offset ${p.add((page - 1) * limit)}`, p.values);
  return { items: rows.map(map), total: c!.n, page, limit };
}

const toArticleCard = (r: Row): ArticleCard => ({
  id: r.id, slug: r.slug, category: r.category, title: l10n(r, 'title'), summary: l10n(r, 'summary'), cover: r.cover, publishedAt: r.published_at,
});
export const toArticle = (r: Row): Article => ({ ...toArticleCard(r), body: l10n(r, 'body') });

export const VERIFICATIONS = 'verifications v join users u on u.id = v.user_id';
export const VERIFICATION_COLUMNS = 'v.*, u.name user_name, u.phone user_phone';
export const toVerification = (r: Row): Verification => ({
  id: r.id, user: { id: r.user_id, name: r.user_name, phone: r.user_phone }, kind: r.kind, files: r.files, status: r.status, note: r.note, createdAt: r.created_at,
});

const leadInput = z.object({
  kind: z.enum(LEAD_KINDS), name: text(80, 2), phone: phoneSchema,
  intent: z.enum(LEAD_INTENTS).nullish(), propertyType: z.enum(PROPERTY_TYPES).nullish(),
  regionId: z.int32().nullish(), districtId: z.int32().nullish(),
  amount: z.number().int().positive().max(1e13).nullish(), currency: z.enum(CURRENCIES).default('uzs'),
  downPayment: z.number().int().min(0).max(100).nullish(), comment: text(2000).nullish(), share: z.boolean().default(false),
});

export const contentRoutes: Route = (app, db) => {
  app.get('/api/articles', async (req) => {
    const f = parse(pageQuery.extend({ category: z.enum(ARTICLE_CATEGORIES).optional() }), req.query);
    const p = new Params();
    const where = f.category ? `published_at is not null and category = ${p.add(f.category)}` : 'published_at is not null';
    return paged(db, '*', `articles where ${where}`, 'published_at desc, id desc', p, f, toArticleCard);
  });

  app.get('/api/articles/:slug', async (req) => {
    const { slug } = parse(z.object({ slug: z.string().max(200) }), req.params);
    const { rows: [r] } = await db.query('select * from articles where slug = $1 and published_at is not null', [slug]);
    if (!r) throw notFound('Maqola');
    return toArticle(r);
  });

  app.post('/api/leads', { config: { rateLimit: { max: 5, timeWindow: '1 hour' } } }, async (req) => {
    const b = parse(leadInput, req.body);
    if (b.regionId != null || b.districtId != null) {
      const { count } = await db.query(
        `select 1 from regions r where r.id = $1 and ($2::int is null or exists (select 1 from districts d where d.id = $2 and d.region_id = r.id))`,
        [b.regionId ?? null, b.districtId ?? null]);
      if (!count) throw new HttpError(422, 'invalid', "Hudud noto'g'ri tanlangan", { regionId: 'invalid' });
    }
    await db.tx(async (q) => {
      const { rows: [lead] } = await q.query(
        `insert into leads(kind, user_id, intent, property_type, region_id, district_id, amount, currency, down_payment, name, phone, comment, shared_until)
         values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12, case when $13::boolean then now() + interval '30 days' end) returning id`,
        [b.kind, req.user?.id ?? null, b.intent ?? null, b.propertyType ?? null, b.regionId ?? null, b.districtId ?? null, b.amount ?? null, b.currency,
          b.downPayment ?? null, b.name, b.phone, b.comment || null, b.share]);
      const { rows: admins } = await q.query(`select id from users where role = 'admin' and blocked_at is null`);
      for (const a of admins) await notify(q, a.id, 'lead', { leadId: lead!.id, kind: b.kind, name: b.name });
    });
    return { ok: true };
  });

  app.get('/api/me/verification', async (req): Promise<Verification | null> => {
    const { rows: [r] } = await db.query(
      `select ${VERIFICATION_COLUMNS} from ${VERIFICATIONS} where v.user_id = $1 order by v.id desc limit 1`, [requireUser(req).id]);
    return r ? toVerification(r) : null;
  });

  app.post('/api/me/verification', async (req) => {
    const me = requireUser(req);
    const b = parse(z.object({ kind: z.enum(['person', 'agency']), files: z.array(privateKey).min(1, 'required').max(6, 'too_many') }), req.body);
    const { count } = await db.query(
      `insert into verifications(user_id, kind, files) values ($1,$2,$3) on conflict (user_id) where status = 'pending' do nothing returning id`, [me.id, b.kind, b.files]);
    if (!count) throw conflict('verification_pending', "Hujjatlaringiz allaqachon ko'rib chiqilmoqda");
    return { ok: true };
  });

  app.post('/api/uploads/private', { config: { rateLimit: { max: 20, timeWindow: '1 hour' } } }, async (req) => {
    requireUser(req);
    return { key: await savePrivate(await readUpload(req)) };
  });

  app.get('/api/sitemap', async () => {
    const { rows: listings } = await db.query(
      `select id, updated_at "updatedAt" from listings where status = 'active' and (expires_at is null or expires_at > now()) order by id desc limit 45000`);
    const { rows: articles } = await db.query(`select slug, updated_at "updatedAt" from articles where published_at is not null order by id desc`);
    return { listings, articles };
  });
};

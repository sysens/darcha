import type { FastifyRequest } from 'fastify';
import { z } from 'zod';
import {
  CURRENCIES, LEAD_INTENTS, LEAD_STATUSES,
  type AgentClient, type AgentProfile, type Conversation, type Lead, type Message, type Notification, type Page, type Review,
} from '../../../shared/types.ts';
import type { Route } from '../app.ts';
import type { Q, Row } from '../db.ts';
import { loadUser, requireAgent, requireUser } from '../lib/auth.ts';
import { emit, notify, subscribe } from '../lib/events.ts';
import { HttpError, conflict, idParam, notFound, pageQuery, parse, phoneSchema, text } from '../lib/http.ts';
import { Params, SELLER_COLUMNS, toSeller } from '../lib/listings.ts';

const NO_NAME = 'Foydalanuvchi';
const OPEN = `l.status = 'active' and (l.expires_at is null or l.expires_at > now())`;
const PROFILE_COLUMNS = `${SELLER_COLUMNS}, u.about, u.created_at,
  (select count(*) from listings l where l.user_id = u.id and ${OPEN}) active_listings,
  array(select distinct l.region_id from listings l where l.user_id = u.id and ${OPEN} order by 1) region_ids`;

const regionId = z.coerce.number().int().positive().max(1e6);
const clientInput = z.object({
  name: text(100, 1), phone: phoneSchema, intent: z.enum(LEAD_INTENTS),
  budget: z.number().int().positive().max(1e13).nullable().optional(), currency: z.enum(CURRENCIES).optional(),
  status: z.enum(LEAD_STATUSES).optional(), note: text(2000).nullable().optional(),
});

const toProfile = (r: Row): AgentProfile => ({
  ...toSeller(r), about: r.about, since: r.created_at, activeListings: r.active_listings, regionIds: r.region_ids,
});
const toMessage = (r: Row, me: number): Message => ({
  id: r.id, conversationId: r.conversation_id, body: r.body, mine: r.sender_id === me, createdAt: r.created_at, readAt: r.read_at,
});
const toClient = (r: Row): AgentClient => ({
  id: r.id, name: r.name, phone: r.phone, intent: r.intent, budget: r.budget, currency: r.currency, status: r.status, note: r.note,
  createdAt: r.created_at, updatedAt: r.updated_at,
});
/** "+998901234512" → "+998 90 *** ** 12" */
const maskPhone = (p: string) => `+998 ${p.slice(4, 6)} *** ** ${p.slice(-2)}`;

/** Sahifa va umumiy son. SQL bo'laklari faqat shu fayldan keladi, foydalanuvchi qiymatlari — `p` orqali. */
async function paged<T>(q: Q, sql: { columns: string; from: string; order: string }, p: Params, at: { page: number; limit: number }, map: (r: Row) => T): Promise<Page<T>> {
  const { rows: [c] } = await q.query(`select count(*) n from ${sql.from}`, p.values);
  const { rows } = await q.query(
    `select ${sql.columns} from ${sql.from} order by ${sql.order} limit ${at.limit} offset ${(at.page - 1) * at.limit}`, p.values);
  return { items: rows.map(map), total: c!.n, ...at };
}

// shortcut: oxirgi 200 ta suhbat qaytadi; shundan ko'p yozishadigan sotuvchi paydo bo'lsa, sahifalash qo'shing.
async function conversations(q: Q, me: number, id: number | null = null): Promise<Conversation[]> {
  const { rows } = await q.query(
    `select c.id, u.id peer_id, u.name peer_name, u.avatar, u.verified_at, l.id listing_id, l.title, l.price, l.currency,
       (select lp.url from listing_photos lp where lp.listing_id = l.id order by lp.position limit 1) photo,
       m.body, m.created_at sent_at, m.sender_id,
       (select count(*) from messages x where x.conversation_id = c.id and x.sender_id <> $1 and x.read_at is null) unread
     from conversations c
     join users u on u.id = case when c.buyer_id = $1 then c.seller_id else c.buyer_id end
     left join listings l on l.id = c.listing_id
     left join lateral (select * from messages where conversation_id = c.id order by id desc limit 1) m on true
     where (c.buyer_id = $1 or c.seller_id = $1) and ($2::bigint is null or c.id = $2)
     order by c.last_message_at desc, c.id desc limit 200`, [me, id]);
  return rows.map((r) => ({
    id: r.id, peer: { id: r.peer_id, name: r.peer_name ?? NO_NAME, avatar: r.avatar, verified: !!r.verified_at },
    listing: r.listing_id && { id: r.listing_id, title: r.title, price: r.price, currency: r.currency, photo: r.photo },
    lastMessage: r.sent_at && { body: r.body, createdAt: r.sent_at, mine: r.sender_id === me },
    unread: r.unread,
  }));
}

/** Ishtirokchi ekanini tekshirish va yozish — bitta atomar so'rov. Begona suhbat → 404. */
async function send(q: Q, conversationId: number, sender: number, body: string): Promise<Row> {
  const { rows: [m] } = await q.query(
    `with c as (update conversations set last_message_at = now() where id = $1 and (buyer_id = $2 or seller_id = $2) returning id, buyer_id, seller_id),
          m as (insert into messages(conversation_id, sender_id, body) select c.id, $2, $3 from c returning *)
     select m.*, c.buyer_id, c.seller_id from m, c`, [conversationId, sender, body]);
  if (!m) throw notFound('Suhbat');
  return m;
}
const broadcast = (m: Row) => { for (const id of [m.buyer_id, m.seller_id]) emit(id, 'message', toMessage(m, id)); };

export const socialRoutes: Route = (app, db) => {
  const byUser = (max: number, timeWindow: string) =>
    ({ max, timeWindow, keyGenerator: (req: FastifyRequest) => (req.user ? `u${req.user.id}` : req.ip) });

  const mustExist = async (id: number) => {
    const { count } = await db.query('select 1 from users where id = $1 and blocked_at is null', [id]);
    if (!count) throw notFound('Sotuvchi');
  };
  const mustJoin = async (id: number, me: number) => {
    const { count } = await db.query('select 1 from conversations where id = $1 and (buyer_id = $2 or seller_id = $2)', [id, me]);
    if (!count) throw notFound('Suhbat');
  };

  // ── Rieltorlar va sharhlar ──
  app.get('/api/agents', async (req) => {
    const f = parse(pageQuery.extend({ q: z.string().trim().max(100).optional(), region: regionId.optional(), sort: z.enum(['rating', 'reviews']).default('rating') }), req.query);
    const p = new Params();
    const where = [`u.role = 'agent'`, 'u.blocked_at is null'];
    if (f.q) where.push(`u.name ilike ${p.add(`%${f.q.replace(/[\\%_]/g, '\\$&')}%`)}`);
    if (f.region) where.push(`exists (select 1 from listings l where l.user_id = u.id and l.region_id = ${p.add(f.region)} and ${OPEN})`);
    const order = f.sort === 'reviews' ? 'seller_review_count desc, seller_rating desc nulls last' : 'seller_rating desc nulls last, seller_review_count desc';
    return paged(db, { columns: PROFILE_COLUMNS, from: `users u where ${where.join(' and ')}`, order: `${order}, u.id` }, p, { page: f.page, limit: f.limit }, toProfile);
  });

  app.get('/api/agents/:id', async (req) => {
    const { rows: [u] } = await db.query(`select ${PROFILE_COLUMNS} from users u where u.id = $1 and u.blocked_at is null`, [idParam(req)]);
    if (!u) throw notFound('Sotuvchi');
    return toProfile(u);
  });

  app.get('/api/agents/:id/reviews', async (req) => {
    const id = idParam(req), at = parse(pageQuery, req.query), p = new Params();
    await mustExist(id);
    return paged(db, { columns: 'r.*, u.name, u.avatar', from: `reviews r join users u on u.id = r.author_id where r.seller_id = ${p.add(id)}`, order: 'r.id desc' }, p, at,
      (r): Review => ({ id: r.id, author: { id: r.author_id, name: r.name ?? NO_NAME, avatar: r.avatar }, rating: r.rating, body: r.body, createdAt: r.created_at }));
  });

  // Chegara: sharhni o'chirib-yozib, sotuvchini bildirishnomaga ko'mib tashlamaslik uchun.
  app.put('/api/agents/:id/review', { config: { rateLimit: byUser(20, '1 hour') } }, async (req) => {
    const me = requireUser(req), id = idParam(req);
    const b = parse(z.object({ rating: z.number().int().min(1).max(5), body: text(2000).default('') }), req.body);
    await mustExist(id);
    const { count } = await db.query(
      `select 1 from interests i join listings l on l.id = i.listing_id
       where i.user_id = $1 and l.user_id = $2 and i.user_id <> l.user_id and i.kind in ('phone','message') limit 1`, [me.id, id]);
    if (!count) throw new HttpError(403, 'no_contact', 'Sharh qoldirish uchun avval sotuvchiga yozing yoki raqamini oching');
    await db.tx(async (q) => {
      const { rows: [r] } = await q.query(
        `insert into reviews(seller_id, author_id, rating, body) values ($1,$2,$3,$4)
         on conflict (seller_id, author_id) do update set rating = excluded.rating, body = excluded.body
         returning id, (xmax = 0) created`, [id, me.id, b.rating, b.body]);
      if (r!.created) await notify(q, id, 'review', { reviewId: r!.id, rating: b.rating, author: me.name ?? NO_NAME }); // tahrirda qayta bezovta qilinmaydi
    });
    return { ok: true };
  });
  app.delete('/api/agents/:id/review', async (req) => {
    const { count } = await db.query('delete from reviews where author_id = $1 and seller_id = $2 returning id', [requireUser(req).id, idParam(req)]);
    if (!count) throw notFound('Sharh');
    return { ok: true };
  });

  // ── Xabarlar ──
  // Plagin har marshrutga alohida hisoblagich beradi; ikkala yuborish yo'li bitta chegarani bo'lishishi uchun umumiy handler olinadi.
  const messageLimit = { config: { rateLimit: false as const }, onRequest: app.rateLimit(byUser(30, '1 minute')) };
  const messageBody = text(2000, 1);

  app.get('/api/conversations', async (req) => conversations(db, requireUser(req).id));

  app.post('/api/conversations', messageLimit, async (req) => {
    const me = requireUser(req);
    const b = parse(z.object({ listingId: z.number().int().positive().max(Number.MAX_SAFE_INTEGER), body: messageBody }), req.body);
    const m = await db.tx(async (q) => {
      // E'lon qatori qulflanadi: bir vaqtda kelgan ikki "birinchi xabar" ikkita suhbat ochmaydi.
      const { rows: [l] } = await q.query(`select l.user_id, (${OPEN}) open from listings l where l.id = $1 for update`, [b.listingId]);
      if (!l) throw notFound("E'lon");
      if (l.user_id === me.id) throw conflict('own_listing', "Bu sizning e'loningiz — o'zingizga yozib bo'lmaydi");
      const key = [b.listingId, me.id, l.user_id];
      let { rows: [c] } = await q.query('select id from conversations where listing_id = $1 and buyer_id = $2 and seller_id = $3', key);
      if (!c) {
        if (!l.open) throw notFound("E'lon");
        ({ rows: [c] } = await q.query('insert into conversations(listing_id, buyer_id, seller_id) values ($1,$2,$3) returning id', key));
      }
      await q.query(`insert into interests(listing_id, user_id, kind) values ($1,$2,'message') on conflict do nothing`, [b.listingId, me.id]);
      return send(q, c!.id, me.id, b.body);
    });
    broadcast(m);
    return (await conversations(db, me.id, m.conversation_id))[0];
  });

  app.get('/api/conversations/:id/messages', async (req) => {
    const me = requireUser(req), id = idParam(req);
    const { before } = parse(z.object({ before: z.coerce.number().int().positive().max(Number.MAX_SAFE_INTEGER).optional() }), req.query);
    await mustJoin(id, me.id);
    const { rows } = await db.query(
      'select * from messages where conversation_id = $1 and ($2::bigint is null or id < $2) order by id desc limit 50', [id, before ?? null]);
    return rows.reverse().map((r) => toMessage(r, me.id));
  });
  app.post('/api/conversations/:id/messages', messageLimit, async (req) => {
    const me = requireUser(req);
    const m = await send(db, idParam(req), me.id, parse(z.object({ body: messageBody }), req.body).body);
    broadcast(m);
    return toMessage(m, me.id);
  });
  app.post('/api/conversations/:id/read', async (req) => {
    const me = requireUser(req), id = idParam(req);
    await mustJoin(id, me.id);
    const { rows } = await db.query('update messages set read_at = now() where conversation_id = $1 and sender_id <> $2 and read_at is null returning *', [id, me.id]);
    // Yozgan odamga bitta hodisa yetadi: eng oxirgi xabari o'qilgan bo'lsa, oldingilari ham o'qilgan.
    const last = rows.sort((a, b) => b.id - a.id)[0];
    if (last) emit(last.sender_id, 'message', toMessage(last, last.sender_id));
    return { ok: true };
  });

  // ── Bildirishnomalar va jonli oqim ──
  app.get('/api/notifications', async (req): Promise<Notification[]> => {
    const { rows } = await db.query('select * from notifications where user_id = $1 order by id desc limit 50', [requireUser(req).id]);
    return rows.map((n) => ({ id: n.id, type: n.type, data: n.data, readAt: n.read_at, createdAt: n.created_at }));
  });
  app.post('/api/notifications/read', async (req) => {
    await db.query('update notifications set read_at = now() where user_id = $1 and read_at is null', [requireUser(req).id]);
    return { ok: true };
  });

  app.get('/api/events', (req, reply) => {
    const me = requireUser(req);
    reply.hijack();
    const res = reply.raw;
    if (res.destroyed) return; // mijoz sessiya tekshirilayotganda ketib bo'lgan: 'close' endi kelmaydi, obuna va taymer abadiy qolardi
    // end() dan keyin, ulanish hali yopilmagan paytda kelgan hodisa jarayonni yiqitmasin.
    const write = (chunk: string) => { if (!res.writableEnded) res.write(chunk); };
    res.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-cache, no-transform', 'x-accel-buffering': 'no' });
    write(': ping\n\n');
    const off = subscribe(me.id, (event, data) => write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`));
    const timer = setInterval(async () => {
      // Sessiya yopilgan yoki foydalanuvchi bloklangan bo'lsa, oqim ham to'xtaydi. Bazadagi vaqtinchalik xato oqimni uzmaydi.
      if (await loadUser(db, req).catch(() => true)) write(': ping\n\n');
      else res.end();
    }, 25_000);
    res.on('close', () => { clearInterval(timer); off(); });
  });

  // ── Rieltor kabineti ──
  app.get('/api/me/clients', async (req) => {
    const { rows } = await db.query('select * from agent_clients where agent_id = $1 order by updated_at desc, id desc', [requireAgent(req).id]);
    return rows.map(toClient);
  });
  app.post('/api/me/clients', async (req) => {
    const me = requireAgent(req);
    const set = Object.entries(parse(clientInput, req.body)); // kalitlar sxema bilan cheklangan
    const { rows: [c] } = await db.query(
      `insert into agent_clients(agent_id, ${set.map(([k]) => k).join(', ')}) values ($1, ${set.map((_, i) => `$${i + 2}`).join(', ')}) returning *`,
      [me.id, ...set.map(([, v]) => v)]);
    return toClient(c!);
  });
  app.patch('/api/me/clients/:id', async (req) => {
    const me = requireAgent(req), id = idParam(req);
    const set = Object.entries(parse(clientInput.partial(), req.body));
    const { rows: [c] } = await db.query(
      `update agent_clients set ${['updated_at = now()', ...set.map(([k], i) => `${k} = $${i + 3}`)].join(', ')} where id = $1 and agent_id = $2 returning *`,
      [id, me.id, ...set.map(([, v]) => v)]);
    if (!c) throw notFound('Mijoz');
    return toClient(c);
  });
  app.delete('/api/me/clients/:id', async (req) => {
    const { count } = await db.query('delete from agent_clients where agent_id = $1 and id = $2 returning id', [requireAgent(req).id, idParam(req)]);
    if (!count) throw notFound('Mijoz');
    return { ok: true };
  });

  app.get('/api/me/leads', async (req) => {
    const me = requireAgent(req);
    const f = parse(pageQuery.extend({ kind: z.enum(['mortgage', 'consultation']).optional(), region: regionId.optional() }), req.query);
    const { count: paid } = await db.query('select 1 from subscriptions where user_id = $1 and expires_at > now()', [me.id]);
    const p = new Params();
    const where = ['shared_until > now()', `kind in ('mortgage','consultation')`];
    if (f.kind) where.push(`kind = ${p.add(f.kind)}`);
    if (f.region) where.push(`region_id = ${p.add(f.region)}`);
    return paged(db, { columns: '*', from: `leads where ${where.join(' and ')}`, order: 'id desc' }, p, { page: f.page, limit: f.limit }, (r): Lead => ({
      id: r.id, kind: r.kind, intent: r.intent, propertyType: r.property_type, regionId: r.region_id, districtId: r.district_id, amount: r.amount, currency: r.currency,
      downPayment: r.down_payment, name: r.name, phone: paid ? r.phone : maskPhone(r.phone), comment: r.comment, status: r.status, createdAt: r.created_at,
    }));
  });
};

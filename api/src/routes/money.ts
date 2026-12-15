import { z } from 'zod';
import { PROMOS, type LedgerEntry, type Me, type Page, type PaymentStart, type Plan, type PromoProduct, type Supporter } from '../../../shared/types.ts';
import type { Route } from '../app.ts';
import { env } from '../env.ts';
import { requireUser } from '../lib/auth.ts';
import { clickCall, clickUrl } from '../lib/click.ts';
import { conflict, idParam, l10n, notFound, pageQuery, parse } from '../lib/http.ts';
import { post } from '../lib/ledger.ts';
import { creditPayment, lockPayment, paymeRpc, paymeUrl } from '../lib/payme.ts';
import { loadMe } from './auth.ts';

const PROVIDERS = ['payme', 'click', 'test'] as const;
const enabled = {
  payme: !!(env.payme.key && env.payme.merchantId), click: !!(env.click.secretKey && env.click.serviceId && env.click.merchantId), test: env.testPayments,
};
const providers = PROVIDERS.filter((p) => enabled[p]);

const amount = z.number().int().min(1000, 'min').max(50_000_000, 'max');

export const moneyRoutes: Route = (app, db) => {
  app.get('/api/prices', async (): Promise<{ promos: PromoProduct[]; plans: Plan[] }> => {
    const { rows: promos } = await db.query<PromoProduct>('select code, price, days from promo_products order by price desc');
    const { rows: plans } = await db.query('select * from plans order by position');
    return { promos, plans: plans.map((p) => ({ code: p.code, name: l10n(p), price: p.price, days: p.days, listingLimit: p.listing_limit, vipCredits: p.vip_credits })) };
  });

  app.get('/api/me/ledger', async (req): Promise<Page<LedgerEntry>> => {
    const me = requireUser(req);
    const { page, limit } = parse(pageQuery, req.query);
    const { rows: [c] } = await db.query('select count(*) n from ledger where user_id = $1', [me.id]);
    const { rows } = await db.query('select * from ledger where user_id = $1 order by id desc limit $2 offset $3', [me.id, limit, (page - 1) * limit]);
    return { items: rows.map((r) => ({ id: r.id, amount: r.amount, kind: r.kind, note: r.note, createdAt: r.created_at })), total: c!.n, page, limit };
  });

  app.get('/api/payments/providers', async (req) => { requireUser(req); return providers; });

  app.post('/api/payments', async (req): Promise<PaymentStart> => {
    const me = requireUser(req);
    const b = parse(z.object({ provider: z.enum(PROVIDERS).refine((p) => enabled[p], 'unavailable'), amount }), req.body);
    const { rows: [p] } = await db.query('insert into payments(user_id, provider, amount) values ($1,$2,$3) returning id', [me.id, b.provider, b.amount]);
    const id: number = p!.id;
    const back = `${env.publicUrl}${me.locale === 'uz' ? '' : `/${me.locale}`}/payment/${id}`;
    return { id, url: b.provider === 'payme' ? paymeUrl(id, b.amount, back) : b.provider === 'click' ? clickUrl(id, b.amount, back) : `${back}?test=1` };
  });

  app.get('/api/payments/:id', async (req) => {
    const me = requireUser(req);
    const { rows: [p] } = await db.query('select id, state, amount, provider from payments where id = $1 and user_id = $2', [idParam(req), me.id]);
    if (!p) throw notFound("To'lov");
    return p;
  });

  if (env.testPayments) app.post('/api/payments/:id/test-pay', async (req) => {
    const me = requireUser(req);
    const id = idParam(req);
    await db.tx(async (q) => {
      const p = await lockPayment(q, 'test', id);
      if (p?.user_id !== me.id) throw notFound("To'lov");
      if (p!.state === 'created') await creditPayment(q, p!);
    });
    return { ok: true };
  });

  // Payme va Click so'rovlari: javob doim 200 va o'z formatida, shuning uchun tana xom satr bo'lib keladi, umumiy so'rov chegarasi qo'llanmaydi.
  app.register(async (hooks) => {
    hooks.removeAllContentTypeParsers();
    hooks.addContentTypeParser('*', { parseAs: 'string' }, (_req, body, done) => done(null, body));
    const open = { config: { rateLimit: false } };
    hooks.post('/api/payments/payme', open, async (req) => paymeRpc(db, req.headers.authorization, req.body));
    hooks.post('/api/payments/click/prepare', open, async (req) => clickCall(db, '0', req.body));
    hooks.post('/api/payments/click/complete', open, async (req) => clickCall(db, '1', req.body));
  });

  app.post('/api/listings/:id/promote', async (req): Promise<{ ok: true; balance: number }> => {
    const me = requireUser(req);
    const id = idParam(req);
    const { promo, useCredit } = parse(z.object({ promo: z.enum(PROMOS), useCredit: z.boolean().default(false) })
      .refine((b) => !b.useCredit || b.promo === 'vip', { path: ['useCredit'], message: 'vip_only' }), req.body);
    return db.tx(async (q) => {
      const { rows: [l] } = await q.query(
        `select status = 'active' and (expires_at is null or expires_at > now()) live from listings where id = $1 and user_id = $2 for update`, [id, me.id]);
      if (!l) throw notFound("E'lon");
      if (!l.live) throw conflict('not_active', "Faqat faol e'lonni ko'tarish mumkin");
      const { rows: [product] } = await q.query('select price, days from promo_products where code = $1', [promo]);
      if (useCredit) {
        const { count } = await q.query(
          'update subscriptions set vip_credits = vip_credits - 1 where user_id = $1 and vip_credits > 0 and expires_at > now() returning user_id', [me.id]);
        if (!count) throw conflict('no_credits', "Tarifingizda bepul VIP qolmagan");
      } else {
        await post(q, me.id, -product!.price, 'promo', `${promo} #${id}`);
      }
      await q.query(
        `update listings set
           vip_until = case when $2 = 'vip' then greatest(now(), vip_until) + make_interval(days => $3) else vip_until end,
           top_until = case when $2 = 'top' then greatest(now(), top_until) + make_interval(days => $3) else top_until end,
           bumped_at = case when $2 = 'bump' then now() else bumped_at end
         where id = $1`, [id, promo, product!.days]);
      const { rows: [u] } = await q.query('select balance from users where id = $1', [me.id]);
      return { ok: true, balance: u!.balance };
    });
  });

  app.post('/api/me/plan', async (req): Promise<Me['plan']> => {
    const me = requireUser(req);
    const { code } = parse(z.object({ code: z.string().max(40) }), req.body);
    return db.tx(async (q) => {
      const { rows: [plan] } = await q.query('select * from plans where code = $1', [code]);
      if (!plan) throw notFound('Tarif');
      await post(q, me.id, -plan.price, 'plan', plan.code);
      await q.query(
        `insert into subscriptions(user_id, plan_code, expires_at, vip_credits) values ($1, $2, now() + make_interval(days => $3), $4)
         on conflict (user_id) do update set
           expires_at = case when subscriptions.plan_code = excluded.plan_code
             then greatest(now(), subscriptions.expires_at) + make_interval(days => $3) else excluded.expires_at end,
           vip_credits = subscriptions.vip_credits + excluded.vip_credits, plan_code = excluded.plan_code`,
        [me.id, plan.code, plan.days, plan.vip_credits]);
      await q.query(`update users set role = 'agent' where id = $1 and role = 'user'`, [me.id]);
      return (await loadMe(q, me.id)).plan;
    });
  });

  app.post('/api/supporters', async (req) => {
    const me = requireUser(req);
    const b = parse(z.object({ amount, anonymous: z.boolean().default(false) }), req.body);
    await db.tx(async (q) => {
      await post(q, me.id, -b.amount, 'donation');
      await q.query('insert into donations(user_id, name, amount) values ($1,$2,$3)', [me.id, b.anonymous ? null : me.name, b.amount]);
    });
    return { ok: true };
  });

  app.get('/api/supporters', async (): Promise<Supporter[]> => {
    const { rows } = await db.query('select id, name, amount, created_at from donations order by id desc limit 100');
    return rows.map((r) => ({ id: r.id, name: r.name, amount: r.amount, createdAt: r.created_at }));
  });
};

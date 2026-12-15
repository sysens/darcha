import { randomBytes, randomInt } from 'node:crypto';
import type { FastifyRequest } from 'fastify';
import { z } from 'zod';
import { LOCALES, type Me, type SessionInfo } from '../../../shared/types.ts';
import type { Route } from '../app.ts';
import type { Q } from '../db.ts';
import { env } from '../env.ts';
import { COOKIE, checkPassword, hashPassword, hmac, requireUser, safeEqual, startSession } from '../lib/auth.ts';
import { HttpError, conflict, idParam, l10n, parse, phoneSchema, photoSchema, text } from '../lib/http.ts';
import { sendSms } from '../lib/sms.ts';

const OTP_MINUTES = 5;
const OTP_ATTEMPTS = 5;
const OTP_RESEND_SECONDS = 60;
const OTP_PER_HOUR = 10;

const perIp = (max: number, timeWindow = '10 minutes') => ({ config: { rateLimit: { max, timeWindow } } });

export async function loadMe(q: Q, id: number): Promise<Me> {
  const { rows: [u] } = await q.query(
    `select u.*, s.plan_code, s.expires_at plan_expires, s.vip_credits, p.name_uz plan_uz, p.name_ru plan_ru, p.name_en plan_en, p.listing_limit,
       (select count(*) from messages m join conversations c on c.id = m.conversation_id
         where (c.buyer_id = u.id or c.seller_id = u.id) and m.sender_id <> u.id and m.read_at is null) unread_messages,
       (select count(*) from notifications n where n.user_id = u.id and n.read_at is null) unread_notifications
     from users u left join subscriptions s on s.user_id = u.id and s.expires_at > now() left join plans p on p.code = s.plan_code
     where u.id = $1`, [id]);
  return {
    id: u!.id, phone: u!.phone, name: u!.name, avatar: u!.avatar, about: u!.about, role: u!.role, locale: u!.locale,
    balance: u!.balance, verified: !!u!.verified_at, twoFactor: !!u!.password_hash,
    plan: u!.plan_code ? { code: u!.plan_code, name: l10n(u!, 'plan'), listingLimit: u!.listing_limit, vipCredits: u!.vip_credits, expiresAt: u!.plan_expires } : null,
    unreadMessages: u!.unread_messages, unreadNotifications: u!.unread_notifications,
  };
}

/** Urinishlar soni kod tekshirilishidan OLDIN oshiriladi — parallel so'rovlar chegarani aylanib o'tolmaydi. */
async function checkOtp(q: Q, phone: string, code: string): Promise<void> {
  const { rows: [o] } = await q.query(
    'update otps set attempts = attempts + 1 where phone = $1 and expires_at > now() and attempts < $2 returning code_hash', [phone, OTP_ATTEMPTS]);
  if (!o) throw new HttpError(422, 'code_expired', "Kod eskirgan. Yangisini so'rang", { code: 'expired' });
  if (!safeEqual(o.code_hash, hmac(`${phone}:${code}`))) throw new HttpError(422, 'code_wrong', "Kod noto'g'ri", { code: 'wrong' });
}

/** Kod bir martalik: parallel kelgan bir xil so'rovlardan faqat bittasi sessiya ochadi. */
async function spendOtp(q: Q, phone: string): Promise<void> {
  const { count } = await q.query('delete from otps where phone = $1 returning phone', [phone]);
  if (!count) throw new HttpError(422, 'code_expired', "Kod eskirgan. Yangisini so'rang", { code: 'expired' });
}

export const authRoutes: Route = (app, db) => {
  // IP bo'yicha chegara yetmaydi: ko'p IP bilan bitta odamni SMS'ga ko'mish yoki har daqiqa yangi 5 urinish olib kodni topish mumkin.
  const perPhone = app.createRateLimit({
    max: OTP_PER_HOUR, timeWindow: '1 hour', keyGenerator: (req) => phoneSchema.parse((req.body as { phone: string }).phone),
  });

  app.post('/api/auth/code', perIp(10), async (req) => {
    const { phone } = parse(z.object({ phone: phoneSchema }), req.body);
    // Avval faqat o'qiladi, SMS ketadigan bo'lsa sanaladi: rad etilgan so'rovlar egasining chegarasini yeb qo'ymaydi.
    const used = await perPhone(req, { increment: false });
    if (!used.isAllowed && used.isExceeded) throw new HttpError(429, 'rate_limited', "Bu raqamga juda ko'p kod so'raldi. Bir soatdan keyin urinib ko'ring");
    const code = String(randomInt(100_000, 1_000_000));
    // 60 soniyada bittadan ko'p SMS ketmasligi bazaning o'zida ta'minlanadi.
    const { count } = await db.query(
      `insert into otps(phone, code_hash, expires_at) values ($1, $2, now() + make_interval(mins => $3))
       on conflict (phone) do update set code_hash = excluded.code_hash, expires_at = excluded.expires_at, attempts = 0, sent_at = now()
       where otps.sent_at < now() - make_interval(secs => $4) returning phone`, [phone, hmac(`${phone}:${code}`), OTP_MINUTES, OTP_RESEND_SECONDS]);
    if (!count) throw new HttpError(429, 'code_recent', 'Kod yuborilgan. Qayta yuborish uchun bir daqiqa kuting');
    await perPhone(req);
    const sent = await sendSms(phone, `Darcha: kirish kodi ${code}. Uni hech kimga aytmang.`);
    return { ok: true, devCode: sent || (env.prod && !env.demo) ? undefined : code };
  });

  const login = async (q: Q, phone: string, locale?: string) => {
    const { rows: [u] } = await q.query(
      `insert into users(phone, locale, role) values ($1, coalesce($2,'uz'), $3)
       on conflict (phone) do update set role = case when excluded.role = 'admin' then 'admin' else users.role end
       returning id, blocked_at, password_hash, name`, [phone, locale ?? null, env.adminPhones.includes(phone) ? 'admin' : 'user']);
    if (u!.blocked_at) throw new HttpError(403, 'blocked', 'Hisob bloklangan. Yordam xizmatiga yozing');
    return u!;
  };

  app.post('/api/auth/verify', perIp(30), async (req, reply) => {
    const b = parse(z.object({ phone: phoneSchema, code: z.string().regex(/^\d{6}$/, 'wrong'), locale: z.enum(LOCALES).optional() }), req.body);
    await checkOtp(db, b.phone, b.code);
    const u = await login(db, b.phone, b.locale);
    // Kod o'chirilmaydi: ikkinchi bosqich shu kod bilan birga yuboriladi (urinishlar umumiy hisoblanadi).
    if (u.password_hash) return { ok: false, twoFactor: true };
    await spendOtp(db, b.phone);
    await startSession(db, req, reply, u.id);
    return { ok: true, isNew: !u.name };
  });

  app.post('/api/auth/two-factor', perIp(15), async (req, reply) => {
    const b = parse(z.object({
      phone: phoneSchema, code: z.string().regex(/^\d{6}$/, 'wrong'), password: z.string().max(200).optional(), recovery: z.string().max(40).optional(),
    }), req.body);
    await checkOtp(db, b.phone, b.code);
    const u = await login(db, b.phone);
    if (b.recovery) {
      const { count } = await db.query('update users set password_hash = null, recovery_hash = null where id = $1 and recovery_hash = $2 returning id',
        [u.id, hmac(b.recovery.replace(/[\s-]/g, '').toUpperCase())]);
      if (!count) throw new HttpError(422, 'recovery_wrong', "Tiklash kodi noto'g'ri", { recovery: 'wrong' });
    } else if (!u.password_hash || !(await checkPassword(b.password ?? '', u.password_hash))) {
      throw new HttpError(422, 'password_wrong', "Parol noto'g'ri", { password: 'wrong' });
    }
    await spendOtp(db, b.phone);
    await startSession(db, req, reply, u.id);
    return { ok: true, isNew: false };
  });

  app.post('/api/auth/logout', async (req, reply) => {
    if (req.user) await db.query('delete from sessions where id = $1', [req.user.sessionId]);
    reply.clearCookie(COOKIE, { path: '/' });
    return { ok: true };
  });

  app.get('/api/me', async (req) => loadMe(db, requireUser(req).id));

  app.patch('/api/me', async (req) => {
    const me = requireUser(req);
    const b = parse(z.object({
      name: text(80, 2), about: text(1000).nullable(), avatar: photoSchema.nullable(), locale: z.enum(LOCALES), role: z.enum(['user', 'agent']),
    }).partial(), req.body);
    if (me.role === 'admin') delete b.role;
    const set = Object.entries(b).filter(([, v]) => v !== undefined); // kalitlar yuqoridagi sxema bilan cheklangan
    if (set.length) await db.query(`update users set ${set.map(([k], i) => `${k} = $${i + 2}`).join(', ')} where id = $1`, [me.id, ...set.map(([, v]) => v)]);
    return loadMe(db, me.id);
  });

  const twoFactorOn = () => conflict('two_factor_on', 'Himoya allaqachon yoqilgan');
  const passwordOf = async (req: FastifyRequest) => {
    const me = requireUser(req);
    const { rows: [u] } = await db.query('select password_hash from users where id = $1', [me.id]);
    return { me, hash: u!.password_hash as string | null };
  };

  app.post('/api/me/two-factor', perIp(10), async (req) => {
    const { me, hash } = await passwordOf(req);
    if (hash) throw twoFactorOn();
    const { password } = parse(z.object({ password: z.string().min(8, 'too_short').max(200) }), req.body);
    const recovery = randomBytes(6).toString('hex').toUpperCase();
    const { count } = await db.query('update users set password_hash = $2, recovery_hash = $3 where id = $1 and password_hash is null returning id',
      [me.id, await hashPassword(password), hmac(recovery)]);
    if (!count) throw twoFactorOn();
    return { recovery: recovery.match(/.{4}/g)!.join('-') };
  });

  app.delete('/api/me/two-factor', perIp(10), async (req) => {
    const { me, hash } = await passwordOf(req);
    const { password } = parse(z.object({ password: z.string().max(200) }), req.body);
    if (!hash || !(await checkPassword(password, hash))) throw new HttpError(422, 'password_wrong', "Parol noto'g'ri", { password: 'wrong' });
    await db.query('update users set password_hash = null, recovery_hash = null where id = $1', [me.id]);
    return { ok: true };
  });

  app.get('/api/me/sessions', async (req): Promise<SessionInfo[]> => {
    const me = requireUser(req);
    const { rows } = await db.query('select * from sessions where user_id = $1 and expires_at > now() order by last_seen_at desc', [me.id]);
    return rows.map((s) => ({ id: s.id, userAgent: s.user_agent, ip: s.ip, createdAt: s.created_at, lastSeenAt: s.last_seen_at, current: s.id === me.sessionId }));
  });
  app.delete('/api/me/sessions/:id', async (req) => {
    await db.query('delete from sessions where id = $1 and user_id = $2', [idParam(req), requireUser(req).id]);
    return { ok: true };
  });
  app.delete('/api/me/sessions', async (req) => {
    const me = requireUser(req);
    await db.query('delete from sessions where user_id = $1 and id <> $2', [me.id, me.sessionId]);
    return { ok: true };
  });
};

import { createHash, createHmac, randomBytes, scrypt as scryptCb, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import type { FastifyReply, FastifyRequest } from 'fastify';
import type { Locale, Role } from '../../../shared/types.ts';
import type { Db, Q } from '../db.ts';
import { env } from '../env.ts';
import { HttpError, forbidden } from './http.ts';

export const COOKIE = 'darcha_sid';
const SESSION_DAYS = 60;

export interface AuthUser { id: number; phone: string; name: string | null; role: Role; locale: Locale; verified: boolean; sessionId: number }

declare module 'fastify' { interface FastifyRequest { user: AuthUser | null } }

const scrypt = promisify(scryptCb) as (p: string, s: Buffer, n: number) => Promise<Buffer>;
export async function hashPassword(p: string) {
  const salt = randomBytes(16);
  return `${salt.toString('hex')}:${(await scrypt(p, salt, 32)).toString('hex')}`;
}
export async function checkPassword(p: string, stored: string) {
  const [salt, hash] = stored.split(':') as [string, string];
  return timingSafeEqual(await scrypt(p, Buffer.from(salt, 'hex'), 32), Buffer.from(hash, 'hex'));
}

/** Qisqa kodlar (SMS, tiklash) bazada ochiq turmasligi uchun. */
export const hmac = (v: string) => createHmac('sha256', env.secret).update(v).digest('hex');
export const safeEqual = (a: string, b: string) => {
  const x = Buffer.from(a), y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
};
const tokenHash = (t: string) => createHash('sha256').update(t).digest('hex');

export async function startSession(q: Q, req: FastifyRequest, reply: FastifyReply, userId: number) {
  const token = randomBytes(32).toString('base64url');
  await q.query(
    `insert into sessions(user_id, token_hash, user_agent, ip, expires_at) values ($1,$2,$3,$4, now() + make_interval(days => $5))`,
    [userId, tokenHash(token), req.headers['user-agent']?.slice(0, 300) ?? null, req.ip, SESSION_DAYS],
  );
  reply.setCookie(COOKIE, token, { path: '/', httpOnly: true, sameSite: 'lax', secure: env.publicUrl.startsWith('https:'), maxAge: SESSION_DAYS * 86400 });
}

export async function loadUser(db: Db, req: FastifyRequest): Promise<AuthUser | null> {
  const token = req.cookies[COOKIE];
  if (!token) return null;
  const { rows: [r] } = await db.query(
    `select u.id, u.phone, u.name, u.role, u.locale, u.verified_at, s.id sid, s.last_seen_at < now() - interval '5 minutes' stale
     from sessions s join users u on u.id = s.user_id
     where s.token_hash = $1 and s.expires_at > now() and u.blocked_at is null`, [tokenHash(token)]);
  if (!r) return null;
  if (r.stale) await db.query('update sessions set last_seen_at = now(), ip = $2 where id = $1', [r.sid, req.ip]);
  return { id: r.id, phone: r.phone, name: r.name, role: r.role, locale: r.locale, verified: !!r.verified_at, sessionId: r.sid };
}

export function requireUser(req: FastifyRequest): AuthUser {
  if (!req.user) throw new HttpError(401, 'unauthorized', 'Avval tizimga kiring');
  return req.user;
}
export function requireAdmin(req: FastifyRequest): AuthUser {
  const u = requireUser(req);
  if (u.role !== 'admin') throw forbidden();
  return u;
}
export function requireAgent(req: FastifyRequest): AuthUser {
  const u = requireUser(req);
  if (u.role === 'user') throw new HttpError(403, 'agent_only', "Bu bo'lim faqat rieltorlar uchun");
  return u;
}

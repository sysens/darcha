import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import cookie from '@fastify/cookie';
import multipart from '@fastify/multipart';
import rateLimit from '@fastify/rate-limit';
import statics from '@fastify/static';
import Fastify, { type FastifyInstance } from 'fastify';
import type { Db } from './db.ts';
import { env } from './env.ts';
import { loadUser } from './lib/auth.ts';
import { HttpError } from './lib/http.ts';
import { routes } from './routes/index.ts';

export type Route = (app: FastifyInstance, db: Db) => void;

export async function buildApp(db: Db, opts: { logger?: boolean; rateLimit?: boolean } = {}) {
  const app = Fastify({
    logger: opts.logger ? { redact: ['req.headers.cookie', 'req.headers.authorization'] } : false,
    trustProxy: env.prod ? (_addr: string, hop: number) => hop < env.proxyHops : false, // faqat oldimizdagi proksilar (Caddy yoki web)
    bodyLimit: 1_000_000,
  });

  await app.register(cookie);
  await app.register(multipart, { limits: { fileSize: 12_000_000, files: 1 } });
  await app.register(rateLimit, { global: opts.rateLimit ?? true, max: 600, timeWindow: '1 minute' });

  const uploads = resolve(env.uploadDir);
  mkdirSync(uploads, { recursive: true });
  // `private/` (tasdiqlash hujjatlari) ataylab bu yerdan berilmaydi — faqat admin marshruti orqali.
  await app.register(statics, { root: uploads, prefix: '/uploads/', immutable: true, maxAge: '365d', allowedPath: (p) => !p.startsWith('/private') });

  app.decorateRequest('user', null);
  app.addHook('onRequest', async (req) => {
    // CSRF: cookie SameSite=Lax, bundan tashqari brauzer yuborgan Origin bizniki bo'lishi shart.
    const origin = req.headers.origin;
    if (origin && req.method !== 'GET' && req.method !== 'HEAD' && origin !== env.publicUrl) {
      throw new HttpError(403, 'bad_origin', "So'rov boshqa saytdan yuborilgan");
    }
    req.user = await loadUser(db, req);
  });

  app.setErrorHandler((err: any, req, reply) => {
    if (err instanceof HttpError) return reply.code(err.status).send({ error: err.code, message: err.message, fields: err.fields });
    const status = err.statusCode ?? 500;
    if (status >= 500) { req.log.error(err); if (!opts.logger) console.error(err); }
    const code = status === 429 ? 'rate_limited' : status === 413 ? 'too_large' : status >= 500 ? 'internal' : 'bad_request';
    const message = status === 429 ? "So'rovlar juda ko'p. Bir daqiqadan keyin urinib ko'ring"
      : status >= 500 ? "Serverda xatolik. Birozdan keyin qayta urinib ko'ring" : err.message;
    return reply.code(status).send({ error: code, message });
  });
  app.setNotFoundHandler((_req, reply) => reply.code(404).send({ error: 'not_found', message: "Bunday manzil yo'q" }));

  app.get('/api/health', async () => { await db.query('select 1'); return { ok: true }; });
  for (const r of routes) r(app, db);
  return app;
}

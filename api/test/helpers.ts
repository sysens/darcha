import type { FastifyInstance, InjectOptions } from 'fastify';
import pg from 'pg';
import { buildApp } from '../src/app.ts';
import { createDb, type Db } from '../src/db.ts';

export interface Client {
  id: number;
  call<T = any>(method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE', url: string, body?: unknown, headers?: Record<string, string>): Promise<{ status: number; body: T; headers: Record<string, any> }>;
}
export interface Ctx { app: FastifyInstance; db: Db; guest: Client; login(phone: string, role?: 'user' | 'agent' | 'admin'): Promise<Client>; close(): Promise<void> }

/** Odatda xotiradagi PGlite; TEST_DATABASE_URL berilsa (CI), haqiqiy PostgreSQL'da har fayl uchun alohida yangi baza. */
async function freshDb(): Promise<Db> {
  const base = process.env.TEST_DATABASE_URL;
  if (!base) return createDb('pglite://memory');
  const name = `darcha_test_${process.pid}_${Date.now()}`;
  const admin = new pg.Client({ connectionString: base });
  await admin.connect();
  await admin.query(`create database ${name}`);
  await admin.end();
  const url = new URL(base);
  url.pathname = `/${name}`;
  return createDb(url.href);
}

/** Har bir test fayli uchun toza baza va haqiqiy HTTP qatlami. Hududlar: 1 Toshkent (tuman 1, 2), 2 Samarqand (tuman 3). */
export async function setup(): Promise<Ctx> {
  const db = await freshDb();
  await db.query(`insert into regions values (1,'toshkent-shahri','Toshkent shahri','Город Ташкент','Tashkent city',41.31,69.28),(2,'samarqand','Samarqand viloyati','Самаркандская область','Samarkand region',39.65,66.96)`);
  await db.query(`insert into districts values (1,1,'chilonzor','Chilonzor tumani','Чиланзарский район','Chilanzar district',41.27,69.20),(2,1,'yunusobod','Yunusobod tumani','Юнусабадский район','Yunusabad district',41.36,69.28),(3,2,'samarqand','Samarqand shahri','Город Самарканд','Samarkand city',39.65,66.96)`);
  const app = await buildApp(db, { rateLimit: false });

  const client = (cookie = '', id = 0): Client => ({
    id,
    async call(method, url, body, headers) {
      const r = await app.inject({ method, url: `/api${url}`, payload: body as InjectOptions['payload'], headers: { ...(cookie && { cookie }), ...headers } });
      const json = r.body && String(r.headers['content-type']).includes('json');
      return { status: r.statusCode, body: json ? r.json() : (r.body as any), headers: r.headers };
    },
  });
  const guest = client();
  return {
    app, db, guest,
    async login(phone, role = 'user') {
      const { body: { devCode } } = await guest.call('POST', '/auth/code', { phone });
      const r = await guest.call('POST', '/auth/verify', { phone, code: devCode });
      if (r.status !== 200) throw new Error(JSON.stringify(r.body));
      const cookie = String(r.headers['set-cookie']).split(';')[0]!;
      const { rows: [u] } = await db.query('update users set role = $2, name = coalesce(name, $3) where phone = $1 returning id', [phone, role, `Test ${phone.slice(-4)}`]);
      return client(cookie, u!.id);
    },
    async close() { app.server.closeAllConnections(); await app.close(); await db.close(); },
  };
}

import { mkdirSync, readFileSync, readdirSync } from 'node:fs';
import pg from 'pg';

export type Row = Record<string, any>;
export interface Q { query<T = Row>(sql: string, params?: unknown[]): Promise<{ rows: T[]; count: number }> }
export interface Db extends Q {
  tx<T>(fn: (q: Q) => Promise<T>): Promise<T>;
  close(): Promise<void>;
}
type InternalDb = Db & { exec(q: Q, sql: string): Promise<void> };

/** postgres:// → haqiqiy PostgreSQL; pglite://papka yoki pglite://memory → jarayon ichidagi PostgreSQL (lokal va test). */
export async function createDb(url: string): Promise<Db> {
  const db = url.startsWith('pglite://') ? await openPglite(url.slice('pglite://'.length)) : openPg(url);
  await migrate(db);
  return db;
}

function openPg(url: string): InternalDb {
  pg.types.setTypeParser(20, Number); // bigint: pul va id'lar 2^53 dan ancha kichik
  const pool = new pg.Pool({ connectionString: url, max: 10 });
  pool.on('error', (e) => console.error('pg pool', e));
  const wrap = (c: pg.Pool | pg.PoolClient): Q => ({
    async query(sql, params) {
      const r = await c.query(sql, params as any[]);
      return { rows: r.rows as any[], count: r.rowCount ?? 0 };
    },
  });
  return {
    ...wrap(pool),
    exec: async (q, sql) => void (await q.query(sql)),
    async tx(fn) {
      const client = await pool.connect();
      try {
        await client.query('begin');
        const out = await fn(wrap(client));
        await client.query('commit');
        return out;
      } catch (e) {
        await client.query('rollback').catch(() => {});
        throw e;
      } finally {
        client.release();
      }
    },
    close: () => pool.end(),
  };
}

async function openPglite(path: string): Promise<InternalDb> {
  const { PGlite } = await import('@electric-sql/pglite');
  const { pg_trgm } = await import('@electric-sql/pglite/contrib/pg_trgm');
  if (path !== 'memory') mkdirSync(path, { recursive: true });
  const lite = await PGlite.create({ dataDir: path === 'memory' ? undefined : path, extensions: { pg_trgm }, parsers: { 20: Number } });
  const raw = new WeakMap<Q, { exec(sql: string): Promise<unknown> }>();
  const wrap = (c: any): Q => {
    const q: Q = {
      async query(sql, params) {
        const r = await c.query(sql, params);
        return { rows: r.rows, count: r.affectedRows || r.rows.length };
      },
    };
    raw.set(q, c);
    return q;
  };
  return {
    ...wrap(lite),
    exec: async (q, sql) => void (await raw.get(q)!.exec(sql)),
    tx: (fn) => lite.transaction((t) => fn(wrap(t))) as Promise<any>,
    close: () => lite.close(),
  };
}

const dir = new URL('../migrations/', import.meta.url);

async function migrate(db: InternalDb) {
  await db.query('create table if not exists _migrations (name text primary key, at timestamptz not null default now())');
  await db.tx(async (q) => {
    await q.query('select pg_advisory_xact_lock(727001)'); // bir nechta nusxa bir vaqtda ko'tarilsa
    const done = new Set((await q.query<{ name: string }>('select name from _migrations')).rows.map((r) => r.name));
    for (const name of readdirSync(dir).filter((f) => f.endsWith('.sql')).sort()) {
      if (done.has(name)) continue;
      await db.exec(q, readFileSync(new URL(name, dir), 'utf8'));
      await q.query('insert into _migrations(name) values ($1)', [name]);
    }
  });
}

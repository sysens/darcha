import type { Db, Q, Row } from '../db.ts';
import { notify } from './events.ts';
import { Params, listingQuery, publicFilter } from './listings.ts';
import { refreshUsdRate } from './rate.ts';

type Job = { name: string; everyMs: number; run: (db: Db) => Promise<void> };
const HOUR = 3_600_000;

/** Muddati o'tgan e'lonlar yopiladi, 3 kun qolganlar egasiga eslatiladi. */
export async function expireListings(db: Db) {
  const { rows } = await db.query(
    `update listings set status = 'archived', updated_at = now() where status = 'active' and expires_at < now() returning id, user_id, title`);
  for (const l of rows) await notify(db, l.user_id, 'listing_expired', { listingId: l.id, title: l.title });

  const { rows: soon } = await db.query(
    `select l.id, l.user_id, l.title from listings l
     where l.status = 'active' and l.expires_at between now() and now() + interval '3 days'
       and not exists (select 1 from notifications n where n.user_id = l.user_id and n.type = 'listing_expiring'
         and (n.data->>'listingId')::bigint = l.id and n.created_at > now() - interval '7 days')`);
  for (const l of soon) await notify(db, l.user_id, 'listing_expiring', { listingId: l.id, title: l.title });
}

/** Saqlangan qidiruvga `col` vaqtidan beri chiqqan mos e'lonlar soni (o'ziniki hisobga olinmaydi). s — saved_searches qatori. */
export async function countNew(q: Q, s: Row, col: 'seen_at' | 'notified_at'): Promise<number> {
  const p = new Params();
  const { where } = await publicFilter(q, listingQuery.parse(s.query), p);
  const { rows: [r] } = await q.query(
    `select count(*) n from listings l where ${where} and l.user_id <> ${p.add(s.user_id)}
       and l.published_at > (select ${col} from saved_searches where id = ${p.add(s.id)})`, p.values);
  return r!.n;
}

export async function notifySavedSearches(db: Db) {
  // O'qilmagan xabari turgan qidiruv kutadi: keng qidiruv har 15 daqiqada xabar berib, qolgan bildirishnomalarni siqib chiqarmasin.
  const { rows } = await db.query(
    `select s.id, s.user_id, s.name, s.query from saved_searches s where s.notify
       and not exists (select 1 from notifications n where n.user_id = s.user_id and n.type = 'saved_search' and n.read_at is null
         and (n.data->>'searchId')::bigint = s.id) order by s.id`);
  for (const s of rows) {
    try {
      await db.tx(async (q) => {
        const count = await countNew(q, s, 'notified_at');
        if (!count) return;
        await q.query('update saved_searches set notified_at = now() where id = $1', [s.id]);
        await notify(q, s.user_id, 'saved_search', { searchId: s.id, name: s.name, count });
      });
    } catch (e) {
      console.error(`saqlangan qidiruv ${s.id}:`, e); // bitta buzuq yozuv qolganlarini to'xtatmasin
    }
  }
}

export async function cleanup(db: Db) {
  await db.query('delete from sessions where expires_at < now()');
  await db.query('delete from otps where expires_at < now()');
}

export const jobs: Job[] = [
  { name: 'expireListings', everyMs: HOUR, run: expireListings },
  { name: 'savedSearches', everyMs: HOUR / 4, run: notifySavedSearches },
  { name: 'cleanup', everyMs: 6 * HOUR, run: cleanup },
  { name: 'usdRate', everyMs: 12 * HOUR, run: refreshUsdRate },
];

export function startJobs(db: Db) {
  const timers = jobs.map((j) => {
    const tick = () => j.run(db).catch((e) => console.error(`job ${j.name}:`, e.message ?? e));
    setTimeout(tick, 5_000).unref();
    return setInterval(tick, j.everyMs);
  });
  return () => timers.forEach(clearInterval);
}

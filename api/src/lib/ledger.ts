import type { LedgerEntry } from '../../../shared/types.ts';
import type { Q } from '../db.ts';
import { HttpError } from './http.ts';

/** Balansni o'zgartirishning yagona yo'li. Albatta tranzaksiya ichida chaqiring. amount: + kirim, − chiqim (so'm). */
export async function post(q: Q, userId: number, amount: number, kind: LedgerEntry['kind'], note: string | null = null, paymentId: number | null = null, adminId: number | null = null) {
  const r = await q.query('update users set balance = balance + $2 where id = $1 and balance + $2 >= 0 returning id', [userId, amount]);
  if (!r.count) throw new HttpError(402, 'insufficient_funds', "Balansda mablag' yetarli emas");
  await q.query('insert into ledger(user_id, amount, kind, note, payment_id, admin_id) values ($1,$2,$3,$4,$5,$6)', [userId, amount, kind, note, paymentId, adminId]);
}

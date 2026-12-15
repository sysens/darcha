import { z } from 'zod';
import type { L10n } from '../../../shared/types.ts';
import type { Db, Q, Row } from '../db.ts';
import { env } from '../env.ts';
import { safeEqual } from './auth.ts';
import { notify } from './events.ts';
import { HttpError } from './http.ts';
import { post } from './ledger.ts';

/** To'lov qatorini tranzaksiya oxirigacha qulflaydi: takroriy yoki parallel so'rovlar navbatda turadi. */
export async function lockPayment(q: Q, provider: string, rawId: unknown): Promise<Row | undefined> {
  const id = Number(rawId);
  if (!Number.isSafeInteger(id)) return undefined;
  return (await q.query('select * from payments where id = $1 and provider = $2 for update', [id, provider])).rows[0];
}

/** Qulflangan va hali to'lanmagan to'lovni hisobga tushiradi (Payme, Click va test uchun umumiy). */
export async function creditPayment(q: Q, p: Row): Promise<Row> {
  const { rows: [paid] } = await q.query(`update payments set state = 'paid', paid_at = now() where id = $1 returning *`, [p.id]);
  await post(q, p.user_id, p.amount, 'topup', p.provider, p.id);
  await notify(q, p.user_id, 'payment', { paymentId: p.id, amount: p.amount });
  return paid!;
}

export const paymeUrl = (id: number, amount: number, returnUrl: string) =>
  `${env.payme.checkout}/${Buffer.from(`m=${env.payme.merchantId};ac.payment_id=${id};a=${amount * 100};c=${returnUrl}`).toString('base64')}`;

const TIMEOUT_MS = 12 * 3_600_000;

const fail = (code: number, message: string | L10n, data?: string) => Object.assign(new Error(String(code)), { rpc: { code, message, data } });
const unknownPayment = () => fail(-31050, { uz: "To'lov topilmadi", ru: 'Платёж не найден', en: 'Payment not found' }, 'payment_id');
const busyPayment = () => fail(-31051, { uz: "Bu to'lov band yoki yakunlangan", ru: 'Этот платёж занят или завершён', en: 'This payment is in progress or finished' }, 'payment_id');
const wrongAmount = () => fail(-31001, { uz: "Summa noto'g'ri", ru: 'Неверная сумма', en: 'Wrong amount' });
const unknownTransaction = () => fail(-31003, { uz: 'Tranzaksiya topilmadi', ru: 'Транзакция не найдена', en: 'Transaction not found' });
const notPossible = () => fail(-31008, { uz: "Amalni bajarib bo'lmaydi", ru: 'Операцию выполнить нельзя', en: 'Operation is not possible' });
const alreadySpent = () => fail(-31007, { uz: "Mablag' ishlatilgan, bekor qilib bo'lmaydi", ru: 'Средства уже потрачены, отмена невозможна', en: 'The money is already spent' });

const tid = z.string().min(1).max(100);
const byId = z.object({ id: tid });
const target = z.object({ amount: z.number(), account: z.object({ payment_id: z.union([z.string(), z.number()]).optional() }) });

function check<T extends z.ZodType>(schema: T, params: unknown): z.infer<T> {
  const r = schema.safeParse(params);
  if (!r.success) throw fail(-32600, "So'rov parametrlari noto'g'ri");
  return r.data;
}

const ms = (d: Date | null) => (d ? new Date(d).getTime() : 0);
const stateOf = (p: Row) => (p.state === 'pending' ? 1 : p.state === 'paid' ? 2 : p.paid_at ? -2 : -1);
const details = (p: Row) => ({
  create_time: ms(p.accepted_at), perform_time: ms(p.paid_at), cancel_time: ms(p.cancelled_at),
  transaction: String(p.id), state: stateOf(p), reason: p.cancel_reason as number | null,
});

async function payable(q: Q, b: z.infer<typeof target>, id?: string) {
  const p = await lockPayment(q, 'payme', b.account.payment_id);
  if (!p) throw unknownPayment();
  if (b.amount !== p.amount * 100) throw wrongAmount(); // Payme tiyinda yuboradi
  if (p.state !== 'created' && p.external_id !== id) throw busyPayment();
  return p;
}

async function transaction(q: Q, id: string) {
  const { rows: [p] } = await q.query(`select * from payments where provider = 'payme' and external_id = $1 for update`, [id]);
  if (!p) throw unknownTransaction();
  return p;
}

async function call(db: Db, method: unknown, params: unknown) {
  // Muddati o'tgan tranzaksiya alohida yoziladi: keyingi xato uni orqaga qaytarib yubormasligi kerak.
  const expire = (id: string) => db.query(
    `update payments set state = 'cancelled', cancelled_at = now(), cancel_reason = 4
     where provider = 'payme' and external_id = $1 and state = 'pending' and external_time < $2`, [id, Date.now() - TIMEOUT_MS]);

  switch (method) {
    case 'CheckPerformTransaction': {
      const b = check(target, params);
      return db.tx(async (q) => { await payable(q, b); return { allow: true }; });
    }
    case 'CreateTransaction': {
      const b = check(target.extend({ id: tid, time: z.number().int() }), params);
      await expire(b.id);
      return db.tx(async (q) => {
        let p = await payable(q, b, b.id);
        if (p.state === 'created') {
          if (b.time < Date.now() - TIMEOUT_MS) throw notPossible();
          p = (await q.query(
            `update payments set state = 'pending', external_id = $2, external_time = $3, accepted_at = now() where id = $1 returning *`,
            [p.id, b.id, b.time])).rows[0]!;
        }
        if (p.state !== 'pending') throw notPossible();
        return { create_time: ms(p.accepted_at), transaction: String(p.id), state: 1 };
      });
    }
    case 'PerformTransaction': {
      const { id } = check(byId, params);
      await expire(id);
      return db.tx(async (q) => {
        let p = await transaction(q, id);
        if (p.state === 'cancelled') throw notPossible();
        if (p.state === 'pending') p = await creditPayment(q, p);
        return { transaction: String(p.id), perform_time: ms(p.paid_at), state: 2 };
      });
    }
    case 'CancelTransaction': {
      const { id, reason } = check(byId.extend({ reason: z.number().int().max(1000).nullish() }), params);
      return db.tx(async (q) => {
        let p = await transaction(q, id);
        if (p.state !== 'cancelled') {
          if (p.state === 'paid') {
            await post(q, p.user_id, -p.amount, 'refund', p.provider, p.id)
              .catch((e) => { throw e instanceof HttpError ? alreadySpent() : e; });
          }
          p = (await q.query(`update payments set state = 'cancelled', cancelled_at = now(), cancel_reason = $2 where id = $1 returning *`, [p.id, reason ?? null])).rows[0]!;
        }
        return { transaction: String(p.id), cancel_time: ms(p.cancelled_at), state: stateOf(p) };
      });
    }
    case 'CheckTransaction': {
      const { id } = check(byId, params);
      await expire(id);
      return db.tx(async (q) => details(await transaction(q, id)));
    }
    case 'GetStatement': {
      const b = check(z.object({ from: z.number().int(), to: z.number().int() }), params);
      const { rows } = await db.query(
        `select * from payments where provider = 'payme' and external_time between $1 and $2 order by external_time, id`, [b.from, b.to]);
      return { transactions: rows.map((p) => ({ id: p.external_id, time: p.external_time, amount: p.amount * 100, account: { payment_id: String(p.id) }, ...details(p) })) };
    }
    default:
      throw fail(-32601, "Bunday metod yo'q", String(method));
  }
}

/** Payme Merchant API: JSON-RPC 2.0. Xato ham oddiy javob sifatida qaytadi (HTTP doim 200). */
export async function paymeRpc(db: Db, authorization: string | undefined, raw: unknown) {
  let rpc: any;
  try { rpc = JSON.parse(String(raw)); } catch { /* pastda −32700 */ }
  const reply = { jsonrpc: '2.0', id: rpc?.id ?? null };
  try {
    const expected = `Basic ${Buffer.from(`Paycom:${env.payme.key}`).toString('base64')}`;
    if (!env.payme.key || !safeEqual(authorization ?? '', expected)) throw fail(-32504, "Ruxsat yo'q");
    if (rpc === undefined) throw fail(-32700, "JSON o'qilmadi");
    if (typeof rpc?.method !== 'string') throw fail(-32600, "So'rov noto'g'ri");
    return { ...reply, result: await call(db, rpc.method, rpc.params) };
  } catch (e: any) {
    if (!e.rpc) console.error('payme:', e);
    return { ...reply, error: e.rpc ?? { code: -32400, message: 'Ichki xatolik' } };
  }
}

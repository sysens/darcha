import { createHash } from 'node:crypto';
import type { Db, Q, Row } from '../db.ts';
import { env } from '../env.ts';
import { safeEqual } from './auth.ts';
import { creditPayment, lockPayment } from './payme.ts';

export const clickUrl = (id: number, amount: number, returnUrl: string) =>
  `https://my.click.uz/services/pay?${new URLSearchParams({
    service_id: env.click.serviceId, merchant_id: env.click.merchantId, amount: String(amount), transaction_param: String(id), return_url: returnUrl,
  })}`;

const NOTES: Record<number, string> = {
  0: 'Success', [-1]: 'Sign check failed', [-2]: 'Incorrect amount', [-3]: 'Action not found', [-4]: 'Already paid',
  [-5]: 'Payment not found', [-6]: 'Transaction not found', [-9]: 'Transaction cancelled',
};

type Form = Record<string, string | undefined>;

const cancel = async (q: Q, p: Row) => {
  await q.query(`update payments set state = 'cancelled', cancelled_at = now() where id = $1`, [p.id]);
  return -9;
};

async function prepare(q: Q, f: Form, p: Row) {
  if (p.state === 'paid') return -4;
  if (p.state === 'cancelled') return -9;
  if (Number(f.amount) !== p.amount) return -2;
  if (Number(f.error) < 0) return cancel(q, p);
  // Mijoz Click'da boshidan boshlasa, yangi tranzaksiya eskisini almashtiradi: eskisining Complete so'rovi -6 oladi va pul qaytadi.
  await q.query(`update payments set state = 'pending', external_id = $2, accepted_at = now() where id = $1`, [p.id, f.click_trans_id]);
  return 0;
}

async function complete(q: Q, f: Form, p: Row) {
  if (p.external_id !== f.click_trans_id || String(p.id) !== f.merchant_prepare_id) return -6;
  if (p.state === 'paid') return -4;
  if (p.state === 'cancelled') return -9;
  if (Number(f.amount) !== p.amount) return -2;
  if (Number(f.error) < 0) return cancel(q, p);
  await creditPayment(q, p);
  return 0;
}

/** Click SHOP API: Prepare (action 0) va Complete (action 1). Javob doim 200, natija `error` maydonida. */
export async function clickCall(db: Db, action: '0' | '1', raw: unknown) {
  const f: Form = Object.fromEntries(new URLSearchParams(String(raw ?? '')));
  const reply = (error: number) => ({
    click_trans_id: Number(f.click_trans_id) || null, merchant_trans_id: f.merchant_trans_id ?? null,
    [action === '0' ? 'merchant_prepare_id' : 'merchant_confirm_id']: error === 0 ? Number(f.merchant_trans_id) : null,
    error, error_note: NOTES[error],
  });

  const signed = [f.click_trans_id, f.service_id, env.click.secretKey, f.merchant_trans_id, action === '1' ? f.merchant_prepare_id : '', f.amount, f.action, f.sign_time];
  const sign = createHash('md5').update(signed.map((v) => v ?? '').join('')).digest('hex');
  if (!env.click.secretKey || f.service_id !== env.click.serviceId || !f.click_trans_id || !safeEqual(f.sign_string?.toLowerCase() ?? '', sign)) return reply(-1);
  if (f.action !== action) return reply(-3);

  return reply(await db.tx(async (q) => {
    const p = await lockPayment(q, 'click', f.merchant_trans_id);
    return p ? (action === '0' ? prepare : complete)(q, f, p) : -5;
  }));
}

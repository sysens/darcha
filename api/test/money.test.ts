import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { after, before, test } from 'node:test';
import type { Client, Ctx } from './helpers.ts';

// env import paytida o'qiladi, shuning uchun helpers keyin yuklanadi.
Object.assign(process.env, { PAYME_KEY: 'payme-test-kalit', PAYME_MERCHANT_ID: 'm1', CLICK_SECRET_KEY: 'click-test-kalit', CLICK_SERVICE_ID: '77', CLICK_MERCHANT_ID: '88' });
const { setup } = await import('./helpers.ts');

let t: Ctx;
before(async () => { t = await setup(); });
after(() => t.close());

const balance = async (u: Client) => (await t.db.query('select balance from users where id = $1', [u.id])).rows[0]!.balance as number;
const ledgerSum = async (u: Client) => Number((await t.db.query('select coalesce(sum(amount), 0) n from ledger where user_id = $1', [u.id])).rows[0]!.n);
const topup = async (u: Client, amount: number) => {
  const { body } = await u.call('POST', '/payments', { provider: 'test', amount });
  assert.equal((await u.call('POST', `/payments/${body.id}/test-pay`)).status, 200);
};
const addListing = async (u: Client, status = 'active') => (await t.db.query(
  `insert into listings(user_id, deal, type, title, price, currency, region_id, status) values ($1,'sale','apartment','Sinov xonadoni',50000,'usd',1,$2) returning id`, [u.id, status])).rows[0]!.id as number;

const basic = (key: string) => `Basic ${Buffer.from(`Paycom:${key}`).toString('base64')}`;
const rpc = async (method: string, params: unknown, key = 'payme-test-kalit') => {
  const r = await t.guest.call('POST', '/payments/payme', { id: 1, method, params }, { authorization: basic(key) });
  assert.equal(r.status, 200, 'JSON-RPC har doim HTTP 200');
  return r.body;
};

test("test to'lovi bir marta hisoblanadi va faqat egasiga ochiq", async () => {
  const a = await t.login('+998900000001'), b = await t.login('+998900000002');
  assert.deepEqual((await a.call('GET', '/payments/providers')).body, ['payme', 'click', 'test']);
  assert.equal((await a.call('POST', '/payments', { provider: 'test', amount: 999 })).body.fields.amount, 'min');
  const { body: p } = await a.call('POST', '/payments', { provider: 'test', amount: 30_000 });
  assert.equal(p.url, `http://localhost:3000/payment/${p.id}?test=1`);
  assert.equal((await b.call('GET', `/payments/${p.id}`)).status, 404);
  assert.equal((await b.call('POST', `/payments/${p.id}/test-pay`)).status, 404);
  await Promise.all([1, 2, 3].map(() => a.call('POST', `/payments/${p.id}/test-pay`)));
  assert.equal(await balance(a), 30_000);
  assert.deepEqual((await a.call('GET', `/payments/${p.id}`)).body, { id: p.id, state: 'paid', amount: 30_000, provider: 'test' });
  const { body: page } = await a.call('GET', '/me/ledger');
  assert.equal(page.total, 1);
  assert.equal(page.items[0].kind, 'topup');
  assert.equal((await t.db.query(`select 1 from notifications where user_id = $1 and type = 'payment'`, [a.id])).rows.length, 1);
  // Payme to'lovini test yo'li bilan tasdiqlab bo'lmaydi
  const { body: real } = await a.call('POST', '/payments', { provider: 'payme', amount: 5000 });
  assert.equal((await a.call('POST', `/payments/${real.id}/test-pay`)).status, 404);
});

test("Payme: to'liq yo'l, takroriy so'rovlar, bekor qilish", async () => {
  const u = await t.login('+998900000003');
  const { body: p } = await u.call('POST', '/payments', { provider: 'payme', amount: 50_000 });
  assert.equal(Buffer.from(p.url.split('/').pop(), 'base64').toString(), `m=m1;ac.payment_id=${p.id};a=5000000;c=http://localhost:3000/payment/${p.id}`);
  const account = { payment_id: String(p.id) }, amount = 5_000_000, time = Date.now();

  assert.equal((await rpc('CheckPerformTransaction', { amount, account }, 'xato')).error.code, -32504);
  assert.equal((await rpc('Nomalum', {})).error.code, -32601);
  assert.equal((await rpc('PerformTransaction', {})).error.code, -32600);
  const broken = await t.guest.call('POST', '/payments/payme', '{buzuq', { authorization: basic('payme-test-kalit'), 'content-type': 'application/json' });
  assert.equal(broken.status, 200);
  assert.equal(broken.body.error.code, -32700);
  assert.equal((await rpc('CheckPerformTransaction', { amount: 50_000, account })).error.code, -31001);
  const missing = (await rpc('CheckPerformTransaction', { amount, account: { payment_id: 'abc' } })).error;
  assert.equal(missing.code, -31050);
  assert.equal(missing.data, 'payment_id');
  assert.deepEqual((await rpc('CheckPerformTransaction', { amount, account })).result, { allow: true });

  assert.equal((await rpc('PerformTransaction', { id: 'tx1' })).error.code, -31003);
  const created = await rpc('CreateTransaction', { id: 'tx1', time, amount, account });
  assert.equal(created.result.state, 1);
  assert.deepEqual(await rpc('CreateTransaction', { id: 'tx1', time, amount, account }), created);
  assert.equal((await rpc('CreateTransaction', { id: 'tx2', time, amount, account })).error.code, -31051);

  const performed = await Promise.all([1, 2, 3].map(() => rpc('PerformTransaction', { id: 'tx1' })));
  assert.equal(performed[0].result.state, 2);
  for (const r of performed) assert.deepEqual(r, performed[0]);
  assert.equal(await balance(u), 50_000);

  const check = (await rpc('CheckTransaction', { id: 'tx1' })).result;
  assert.deepEqual([check.state, check.create_time, check.cancel_time, check.reason], [2, created.result.create_time, 0, null]);
  const { transactions } = (await rpc('GetStatement', { from: time, to: time })).result;
  assert.equal(transactions.length, 1);
  assert.deepEqual([transactions[0].id, transactions[0].amount, transactions[0].account], ['tx1', amount, account]);

  // Pul qisman sarflangan: qaytarib bo'lmaydi va holat o'zgarmaydi
  await u.call('POST', '/supporters', { amount: 10_000, anonymous: true });
  assert.equal((await rpc('CancelTransaction', { id: 'tx1', reason: 5 })).error.code, -31007);
  assert.equal((await rpc('CheckTransaction', { id: 'tx1' })).result.state, 2);
  await topup(u, 10_000);
  const cancelled = await rpc('CancelTransaction', { id: 'tx1', reason: 5 });
  assert.equal(cancelled.result.state, -2);
  assert.deepEqual(await rpc('CancelTransaction', { id: 'tx1', reason: 5 }), cancelled);
  assert.equal(await balance(u), 0);
  assert.equal(await ledgerSum(u), 0);
});

test("Payme: 12 soatdan o'tgan va to'lanmasdan bekor qilingan tranzaksiya", async () => {
  const u = await t.login('+998900000004');
  const open = async (id: string) => {
    const { body: p } = await u.call('POST', '/payments', { provider: 'payme', amount: 2000 });
    const params = { id, time: Date.now(), amount: 200_000, account: { payment_id: p.id } };
    assert.equal((await rpc('CreateTransaction', { ...params, time: params.time - 13 * 3_600_000 })).error.code, -31008);
    assert.equal((await rpc('CreateTransaction', params)).result.state, 1);
    return params;
  };
  const late = await open('eski');
  await t.db.query(`update payments set external_time = external_time - 13 * 3600000 where external_id = 'eski'`);
  assert.equal((await rpc('PerformTransaction', { id: 'eski' })).error.code, -31008);
  const s = (await rpc('CheckTransaction', { id: 'eski' })).result;
  assert.deepEqual([s.state, s.reason, s.perform_time], [-1, 4, 0]);
  assert.equal((await rpc('CreateTransaction', late)).error.code, -31008);

  await open('voz');
  assert.equal((await rpc('CancelTransaction', { id: 'voz', reason: 3 })).result.state, -1);
  assert.equal((await rpc('PerformTransaction', { id: 'voz' })).error.code, -31008);
  assert.equal(await balance(u), 0);
});

test("Click: imzo, summa, takroriy va bekor qilingan to'lov", async () => {
  const u = await t.login('+998900000005');
  const send = async (action: 0 | 1, paymentId: number, over: Record<string, string> = {}, secret = 'click-test-kalit') => {
    const f: Record<string, string> = {
      click_trans_id: '9001', service_id: '77', click_paydoc_id: '5', merchant_trans_id: String(paymentId), merchant_prepare_id: action ? String(paymentId) : '',
      amount: '20000.00', action: String(action), error: '0', error_note: 'Success', sign_time: '2026-01-05 10:00:00', ...over,
    };
    f.sign_string ??= createHash('md5').update(f.click_trans_id! + f.service_id + secret + f.merchant_trans_id + f.merchant_prepare_id + f.amount + f.action + f.sign_time).digest('hex');
    const r = await t.guest.call('POST', `/payments/click/${action ? 'complete' : 'prepare'}`, new URLSearchParams(f).toString(), { 'content-type': 'application/x-www-form-urlencoded' });
    assert.equal(r.status, 200);
    return r.body;
  };
  const start = async () => (await u.call('POST', '/payments', { provider: 'click', amount: 20_000 })).body;

  const { id, url } = await start();
  assert.equal(new URL(url).searchParams.get('transaction_param'), String(id));
  assert.equal((await send(0, id, {}, 'begona')).error, -1);
  assert.equal((await send(0, id, { action: '7' })).error, -3);
  assert.equal((await send(0, id, { service_id: '78' })).error, -1, "kalit to'g'ri, lekin xizmat bizniki emas");
  assert.equal((await send(0, 999_999)).error, -5);
  assert.equal((await send(0, id, { amount: '19999' })).error, -2);
  assert.equal((await send(1, id)).error, -6, "Prepare bo'lmagan");
  const ready = await send(0, id);
  assert.deepEqual([ready.error, ready.merchant_prepare_id, ready.click_trans_id], [0, id, 9001]);
  assert.equal((await send(1, id, { click_trans_id: '9002' })).error, -6);
  const codes = (await Promise.all([1, 2, 3].map(() => send(1, id)))).map((r) => r.error).sort();
  assert.deepEqual(codes, [-4, -4, 0]);
  assert.equal(await balance(u), 20_000);
  assert.equal((await send(0, id)).error, -4);

  const second = await start();
  assert.equal((await send(0, second.id, { click_trans_id: '9100' })).error, 0);
  assert.equal((await send(1, second.id, { click_trans_id: '9100', error: '-5017' })).error, -9);
  assert.equal((await send(1, second.id, { click_trans_id: '9100' })).error, -9);
  assert.equal((await u.call('GET', `/payments/${second.id}`)).body.state, 'cancelled');
  assert.equal(await balance(u), 20_000);
});

test("e'lonni ko'tarish: egalik, balans, muddat ustiga qo'shilishi", async () => {
  const u = await t.login('+998900000006'), other = await t.login('+998900000007');
  const id = await addListing(u);
  const promote = (body: unknown, who = u, listing = id) => who.call('POST', `/listings/${listing}/promote`, body);
  assert.equal((await promote({ promo: 'top' })).status, 402);
  await topup(u, 100_000);
  assert.equal((await promote({ promo: 'top' }, other)).status, 404);
  assert.equal((await promote({ promo: 'top' }, u, await addListing(u, 'archived'))).body.error, 'not_active');
  assert.equal((await promote({ promo: 'top', useCredit: true })).status, 422);
  assert.equal((await promote({ promo: 'vip', useCredit: true })).body.error, 'no_credits');
  assert.equal(await balance(u), 100_000, 'rad etilgan amallar pul yechmaydi');

  assert.deepEqual((await promote({ promo: 'top' })).body, { ok: true, balance: 75_000 });
  assert.deepEqual((await promote({ promo: 'top' })).body, { ok: true, balance: 50_000 });
  assert.deepEqual((await promote({ promo: 'bump' })).body, { ok: true, balance: 43_000 });
  const { rows: [l] } = await t.db.query('select round(extract(epoch from top_until - now()) / 86400)::int days, bumped_at, vip_until from listings where id = $1', [id]);
  assert.equal(l!.days, 14);
  assert.ok(l!.bumped_at);
  assert.equal(l!.vip_until, null);
  assert.equal(await ledgerSum(u), 43_000);
});

test("tarif: uzaytirish, almashtirish, bepul VIP va rol", async () => {
  const u = await t.login('+998900000008');
  assert.equal((await u.call('POST', '/me/plan', { code: 'yoq' })).status, 404);
  assert.equal((await u.call('POST', '/me/plan', { code: 'start' })).status, 402);
  await topup(u, 1_000_000);
  const days = (p: { expiresAt: string }) => Math.round((Date.parse(p.expiresAt) - Date.now()) / 86_400_000);
  const first = await u.call('POST', '/me/plan', { code: 'start' });
  assert.deepEqual([first.body.code, first.body.listingLimit, days(first.body)], ['start', 20, 30]);
  assert.equal(days((await u.call('POST', '/me/plan', { code: 'start' })).body), 60);
  const pro = (await u.call('POST', '/me/plan', { code: 'pro' })).body;
  assert.deepEqual([pro.code, days(pro)], ['pro', 30]);
  const { body: me } = await u.call('GET', '/me');
  assert.deepEqual([me.role, me.balance], ['agent', 1_000_000 - 2 * 99_000 - 249_000]);

  const id = await addListing(u);
  assert.deepEqual((await u.call('POST', `/listings/${id}/promote`, { promo: 'vip', useCredit: true })).body, { ok: true, balance: me.balance });
  const { rows: [s] } = await t.db.query('select vip_credits from subscriptions where user_id = $1', [u.id]);
  assert.equal(s!.vip_credits, 5);
});

test("qo'llab-quvvatlovchilar: anonim ism ko'rinmaydi", async () => {
  const u = await t.login('+998900000009');
  await topup(u, 5000);
  assert.equal((await u.call('POST', '/supporters', { amount: 6000 })).status, 402);
  await u.call('POST', '/supporters', { amount: 2000, anonymous: true });
  await u.call('POST', '/supporters', { amount: 3000, anonymous: false });
  const { body } = await t.guest.call('GET', '/supporters');
  assert.deepEqual(body.slice(0, 2).map((s: any) => [s.name, s.amount]), [['Test 0009', 3000], [null, 2000]]);
  assert.equal(await balance(u), 0);
  const prices = (await t.guest.call('GET', '/prices')).body;
  assert.deepEqual(prices.promos.map((p: any) => p.code), ['vip', 'top', 'bump']);
  assert.equal(prices.plans[1].vipCredits, 4);
});

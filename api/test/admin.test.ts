import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { type Client, type Ctx, setup } from './helpers.ts';

let t: Ctx, admin: Client, seller: Client;
before(async () => {
  t = await setup();
  admin = await t.login('+998900000001', 'admin');
  seller = await t.login('+998900000002');
});
after(() => t.close());

async function listing(userId: number, status: string, title = 'Sinov xonadoni') {
  const { rows: [l] } = await t.db.query(
    `insert into listings(user_id, deal, type, title, price, currency, region_id, status) values ($1,'sale','apartment',$2,50000,'usd',1,$3) returning id`, [userId, title, status]);
  return l!.id as number;
}
const row = async (sql: string, params: unknown[]) => (await t.db.query(sql, params)).rows[0]!;
const notes = async (userId: number, type: string) =>
  (await t.db.query('select data from notifications where user_id = $1 and type = $2 order by id', [userId, type])).rows.map((r) => r.data);

test('admin bo\'limi admin bo\'lmaganlarga yopiq', async () => {
  const agent = await t.login('+998900000003', 'agent');
  const id = await listing(seller.id, 'pending');
  for (const [method, url, body] of [
    ['GET', '/admin/stats'], ['GET', '/admin/users'], ['POST', `/admin/listings/${id}/approve`], ['PATCH', `/admin/users/${agent.id}`, { role: 'admin' }],
    ['POST', `/admin/users/${agent.id}/balance`, { amount: 1000, note: 'sinov' }], ['GET', '/admin/articles'],
  ] as const) {
    assert.equal((await t.guest.call(method, url, body)).status, 401, url);
    assert.equal((await agent.call(method, url, body)).status, 403, url);
  }
  assert.equal((await row('select status from listings where id = $1', [id])).status, 'pending');
});

test("moderatsiya: rad etish sababi, tasdiqlash, noto'g'ri holatlar", async () => {
  const id = await listing(seller.id, 'pending', 'Moderatsiya 100% sinovi');
  assert.equal((await admin.call('POST', `/admin/listings/${id}/reject`, {})).status, 422);
  assert.equal((await admin.call('POST', `/admin/listings/${id}/reject`, { reason: "Suratlar noaniq" })).status, 200);
  assert.deepEqual(await notes(seller.id, 'listing_rejected'), [{ listingId: id, title: 'Moderatsiya 100% sinovi', reason: 'Suratlar noaniq' }]);

  assert.equal((await admin.call('POST', `/admin/listings/${id}/approve`)).status, 200);
  const l = await row(
    `select status, reject_reason, published_at, bumped_at, expires_at between now() + interval '29 days' and now() + interval '31 days' ok from listings where id = $1`, [id]);
  assert.equal(l.status, 'active');
  assert.equal(l.reject_reason, null);
  assert.ok(l.published_at && l.bumped_at && l.ok);
  assert.equal((await admin.call('POST', `/admin/listings/${id}/approve`)).body.error, 'wrong_status', 'faol e\'lon muddati qayta uzaymaydi');
  assert.equal((await notes(seller.id, 'listing_approved')).length, 1);
  assert.equal((await admin.call('POST', `/admin/listings/${await listing(seller.id, 'draft')}/approve`)).body.error, 'wrong_status');
  assert.equal((await admin.call('POST', '/admin/listings/999999/approve')).status, 404);

  // Qayta tasdiqlashda birinchi nashr sanasi saqlanadi.
  await t.db.query(`update listings set status = 'pending', published_at = '2026-01-02T00:00:00Z' where id = $1`, [id]);
  await admin.call('POST', `/admin/listings/${id}/approve`);
  assert.equal((await row('select published_at from listings where id = $1', [id])).published_at.toISOString(), '2026-01-02T00:00:00.000Z');

  const found = await admin.call('GET', `/admin/listings?status=active&q=${encodeURIComponent('100% sin')}`);
  assert.deepEqual([found.body.total, found.body.items[0].id, found.body.items[0].seller.id], [1, id, seller.id]);
  assert.equal((await admin.call('GET', `/admin/listings?q=${encodeURIComponent('100_')}`)).body.total, 0, 'LIKE belgilari oddiy matn');
});

test("bloklash sessiya va faol e'lonlarni yopadi; admin o'zini bloklay olmaydi", async () => {
  const bad = await t.login('+998900000004');
  const active = await listing(bad.id, 'active'), pending = await listing(bad.id, 'pending');
  assert.equal((await bad.call('GET', '/me')).status, 200);
  assert.equal((await admin.call('PATCH', `/admin/users/${bad.id}`, { blocked: true })).status, 200);
  assert.equal((await bad.call('GET', '/me')).status, 401);
  assert.equal((await row('select count(*) n from sessions where user_id = $1', [bad.id])).n, 0);
  assert.equal((await row('select status from listings where id = $1', [active])).status, 'archived');
  assert.equal((await admin.call('POST', `/admin/listings/${pending}/approve`)).body.error, 'owner_blocked');
  await admin.call('PATCH', `/admin/users/${bad.id}`, { verified: true });
  const { body } = await admin.call('GET', '/admin/users?q=0000004');
  assert.deepEqual([body.items[0].blocked, body.items[0].verified, body.items[0].role, body.items[0].listings], [true, true, 'user', 2], "yuborilmagan maydonlar o'zgarmaydi");

  // Ekrandagi ko'rinishidan nusxalangan raqam ham topiladi.
  for (const q of ['+998 90 000 00 04', '90 000-00-04']) {
    const of = async (path: string) => (await admin.call('GET', `${path}?q=${encodeURIComponent(q)}`)).body;
    assert.deepEqual([(await of('/admin/users')).items.map((u: any) => u.id), (await of('/admin/listings')).total], [[bad.id], 2], q);
  }

  for (const b of [{ blocked: true }, { role: 'user' }]) assert.equal((await admin.call('PATCH', `/admin/users/${admin.id}`, b)).body.error, 'self_change');
  assert.equal((await admin.call('GET', '/admin/stats')).status, 200);
  assert.equal((await admin.call('PATCH', '/admin/users/999999', { verified: true })).status, 404);
});

test("balans: izoh majburiy, daftar bilan birga o'zgaradi, manfiyga tushmaydi", async () => {
  const url = `/admin/users/${seller.id}/balance`;
  assert.equal((await admin.call('POST', url, { amount: 5000 })).status, 422);
  for (const amount of [0, 1.5, '5000']) assert.equal((await admin.call('POST', url, { amount, note: 'sinov' })).status, 422);
  assert.equal((await admin.call('POST', url, { amount: 5000, note: 'Kompensatsiya' })).status, 200);
  assert.equal((await admin.call('POST', url, { amount: -6000, note: 'Xato' })).status, 402);
  assert.equal((await admin.call('POST', url, { amount: -2000, note: 'Tuzatish' })).status, 200);
  assert.equal((await admin.call('POST', '/admin/users/999999/balance', { amount: 1000, note: 'sinov' })).status, 404);
  const { rows } = await t.db.query('select amount, kind, note from ledger where user_id = $1 order by id', [seller.id]);
  assert.deepEqual(rows, [{ amount: 5000, kind: 'adjust', note: 'Kompensatsiya' }, { amount: -2000, kind: 'adjust', note: 'Tuzatish' }]);
  assert.equal((await row('select balance from users where id = $1', [seller.id])).balance, 3000);
});

test("tasdiqlash arizasi: agentlik rieltor roli beradi, qaror bir marta, admin roli o'zgarmaydi", async () => {
  const add = async (userId: number, kind: string) =>
    (await row(`insert into verifications(user_id, kind, files) values ($1,$2,'{x}') returning id`, [userId, kind])).id;
  const no = await add(seller.id, 'person');
  await admin.call('PATCH', `/admin/verifications/${no}`, { status: 'rejected', note: "Hujjat o'qilmaydi" });
  const yes = await add(seller.id, 'agency');
  assert.equal((await row('select verified_at from users where id = $1', [seller.id])).verified_at, null);
  assert.equal((await admin.call('PATCH', `/admin/verifications/${yes}`, { status: 'approved' })).status, 200);
  const u = await row('select role, verified_at from users where id = $1', [seller.id]);
  assert.equal(u.role, 'agent');
  assert.ok(u.verified_at);
  assert.equal((await admin.call('PATCH', `/admin/verifications/${yes}`, { status: 'rejected' })).body.error, 'already_decided');
  assert.deepEqual(await notes(seller.id, 'verification'), [{ status: 'rejected', note: "Hujjat o'qilmaydi" }, { status: 'approved', note: null }]);

  await admin.call('PATCH', `/admin/verifications/${await add(admin.id, 'agency')}`, { status: 'approved' });
  assert.equal((await row('select role from users where id = $1', [admin.id])).role, 'admin');
  assert.equal((await admin.call('GET', '/admin/verifications?status=approved')).body.total, 2);
});

test("shikoyat e'lonni yopadi, ariza holati o'zgaradi", async () => {
  const id = await listing(seller.id, 'active');
  const r = await row(`insert into reports(listing_id, reason) values ($1,'fake') returning id`, [id]);
  const { body } = await admin.call('GET', '/admin/reports?status=open');
  assert.deepEqual([body.items[0].listing.status, body.items[0].reporter], ['active', null]);
  await t.db.query(`update listings set published_at = now() - interval '29 days', expires_at = now() + interval '1 day' where id = $1`, [id]);
  await admin.call('PATCH', `/admin/reports/${r.id}`, { status: 'resolved', archiveListing: true });
  assert.equal((await row('select status from listings where id = $1', [id])).status, 'archived');
  // Muddati o'tgach ham egasi uni tekshiruvsiz qaytara olmaydi, faqat qayta yuboradi.
  await t.db.query(`update listings set expires_at = expires_at - interval '2 days' where id = $1`, [id]);
  assert.equal((await seller.call('POST', `/listings/${id}/status`, { action: 'renew' })).body.error, 'bad_status');
  assert.equal((await seller.call('POST', `/listings/${id}/status`, { action: 'publish' })).status, 200);
  assert.equal((await row('select status from listings where id = $1', [id])).status, 'pending');
  assert.equal((await admin.call('GET', '/admin/reports?status=open')).body.total, 0);

  const lead = await row(`insert into leads(kind, name, phone) values ('support','Sinov','+998900000009') returning id`, []);
  await admin.call('PATCH', `/admin/leads/${lead.id}`, { status: 'done' });
  assert.equal((await admin.call('GET', '/admin/leads?kind=support&status=done')).body.items[0].id, lead.id);
});

test("statistika: 30 kun, nol kunlar ham, Toshkent vaqti bo'yicha", async () => {
  // Toshkentda kun boshlanishidan 1 daqiqa oldin va keyin: UTC bo'yicha bir sana, bizda ikki xil kun.
  const midnight = `((now() at time zone 'Asia/Tashkent')::date - 5)::timestamp at time zone 'Asia/Tashkent'`;
  for (const shift of ['- interval \'1 minute\'', '+ interval \'1 minute\'']) {
    await t.db.query(`update listings set created_at = ${midnight} ${shift} where id = $1`, [await listing(seller.id, 'archived')]);
  }
  await t.db.query(`insert into payments(user_id, provider, amount, state, paid_at) values ($1,'test',40000,'paid',now()), ($1,'test',9000,'paid',now() - interval '40 days'), ($1,'test',7000,'created',null)`, [seller.id]);
  const { body: s } = await admin.call('GET', '/admin/stats');
  assert.equal(s.daily.length, 30);
  assert.equal(s.daily[29].day, new Date(Date.now() + 5 * 3_600_000).toISOString().slice(0, 10));
  assert.deepEqual([22, 23, 24, 25].map((i) => s.daily[i].listings), [0, 1, 1, 0]);
  assert.equal(s.revenue30d, 40000);
  assert.ok(s.daily[29].users >= 4);
});

test("tasdiqlash: moderator ko'rgandan keyin o'zgargan e'lon chiqib ketmaydi, balans tuzatishda admin yoziladi", async () => {
  const admin = await t.login('+998900000901', 'admin'), owner = await t.login('+998900000902');
  const { rows: [l] } = await t.db.query(
    `insert into listings(user_id, deal, type, title, price, currency, region_id) values ($1,'sale','apartment','Eski sarlavha',50000,'usd',1) returning id`, [owner.id]);
  const seen = (await admin.call('GET', '/admin/listings?status=pending')).body.items.find((x: any) => x.id === l!.id).updatedAt;
  await owner.call('PATCH', `/listings/${l!.id}`, { title: "Yangi, ko'rilmagan sarlavha" });
  assert.equal((await admin.call('POST', `/admin/listings/${l!.id}/approve`, { updatedAt: seen })).body.error, 'changed');
  const now = (await admin.call('GET', `/listings/${l!.id}`)).body.updatedAt;
  assert.equal((await admin.call('POST', `/admin/listings/${l!.id}/approve`, { updatedAt: now })).status, 200);

  await admin.call('POST', `/admin/users/${owner.id}/balance`, { amount: 5000, note: 'sinov' });
  const { rows: [row] } = await t.db.query('select admin_id from ledger where user_id = $1', [owner.id]);
  assert.equal(row!.admin_id, admin.id);
});

import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { emit } from '../src/lib/events.ts';
import { type Client, type Ctx, setup } from './helpers.ts';

let t: Ctx, seller: Client, buyer: Client, other: Client;
before(async () => {
  t = await setup();
  seller = await t.login('+998900000001', 'agent');
  buyer = await t.login('+998900000002');
  other = await t.login('+998900000003', 'agent');
});
after(() => t.close());

async function listing(owner: Client, region = 1): Promise<number> {
  const { rows: [l] } = await t.db.query(
    `insert into listings(user_id, deal, type, title, price, currency, region_id, status, expires_at)
     values ($1,'sale','apartment','Sinov kvartirasi',50000,'usd',$2,'active', now() + interval '30 days') returning id`, [owner.id, region]);
  return l!.id;
}

test("suhbat: bitta ochiladi, faqat ishtirokchilar ko'radi, yopilgan e'londa davom etadi", async () => {
  const id = await listing(seller);
  const sent = await Promise.all(['Salom', 'Hali sotuvdami?'].map((body) => buyer.call('POST', '/conversations', { listingId: id, body })));
  assert.deepEqual(sent.map((r) => r.status), [200, 200]);
  assert.equal(sent[0]!.body.id, sent[1]!.body.id, 'parallel birinchi xabarlar bitta suhbatga tushadi');
  const url = `/conversations/${sent[0]!.body.id}`;

  const { body: [inbox] } = await seller.call('GET', '/conversations');
  assert.equal(inbox.unread, 2);
  assert.equal(inbox.peer.id, buyer.id);
  assert.equal(inbox.listing.id, id);
  assert.equal(inbox.lastMessage.mine, false);

  for (const [m, path, body] of [['GET', '/messages', undefined], ['POST', '/messages', { body: 'x' }], ['POST', '/read', undefined]] as const) {
    assert.equal((await other.call(m, url + path, body)).status, 404, `begona: ${m} ${path}`);
  }
  assert.deepEqual((await other.call('GET', '/conversations')).body, []);

  await seller.call('POST', `${url}/read`);
  assert.equal((await seller.call('GET', '/conversations')).body[0].unread, 0);

  assert.equal((await seller.call('POST', '/conversations', { listingId: id, body: 'x' })).body.error, 'own_listing');
  await t.db.query(`update listings set status = 'archived' where id = $1`, [id]);
  assert.equal((await other.call('POST', '/conversations', { listingId: id, body: 'x' })).status, 404, "yopiq e'longa yangi suhbat ochilmaydi");
  assert.equal((await buyer.call('POST', '/conversations', { listingId: id, body: 'Yana men' })).status, 200);
  assert.equal((await seller.call('POST', `${url}/messages`, { body: 'Sotildi' })).body.mine, true);
  assert.equal((await buyer.call('POST', `${url}/messages`, { body: '   ' })).status, 422);

  await t.db.query('delete from listings where id = $1', [id]);
  const { body: [c] } = await buyer.call('GET', '/conversations');
  assert.equal(c.listing, null);
  assert.equal(c.lastMessage.body, 'Sotildi');
});

test("xabarlar 50 tadan, eskidan yangiga; before oldingi bo'lakni beradi", async () => {
  const { body: c } = await buyer.call('POST', '/conversations', { listingId: await listing(seller), body: 'birinchi' });
  await t.db.query(`insert into messages(conversation_id, sender_id, body) select $1, $2, 'm' || n from generate_series(1, 59) n`, [c.id, seller.id]);
  const { body: last } = await buyer.call('GET', `/conversations/${c.id}/messages`);
  assert.equal(last.length, 50);
  assert.equal(last.at(-1).body, 'm59');
  const { body: prev } = await buyer.call('GET', `/conversations/${c.id}/messages?before=${last[0].id}`);
  assert.deepEqual([prev.length, prev[0].body, prev[0].mine, prev.at(-1).body], [10, 'birinchi', true, 'm9']);
});

test("sharh: faqat aloqa qilgan odam yozadi, tahrir qo'shimcha bildirishnoma yubormaydi", async () => {
  const s = await t.login('+998900000004', 'agent');
  const id = await listing(s, 2);
  const put = (who: Client, rating = 5) => who.call('PUT', `/agents/${s.id}/review`, { rating, body: 'Yordam berdi' });
  await t.db.query(`insert into interests(listing_id, user_id, kind) values ($1,$2,'favorite'), ($1,$3,'phone')`, [id, buyer.id, s.id]);
  assert.equal((await put(buyer)).body.error, 'no_contact', 'saqlash — aloqa emas');
  assert.equal((await put(s)).body.error, 'no_contact', "o'ziga sharh yozilmaydi");

  await t.db.query(`insert into interests(listing_id, user_id, kind) values ($1,$2,'phone')`, [id, buyer.id]);
  assert.equal((await put(buyer, 6)).status, 422);
  assert.equal((await put(buyer)).status, 200);
  assert.equal((await put(buyer, 4)).status, 200);
  const { body: notes } = await s.call('GET', '/notifications');
  assert.deepEqual(notes.map((n: any) => [n.type, n.data.rating]), [['review', 5]]);

  const { body: profile } = await t.guest.call('GET', `/agents/${s.id}`);
  assert.deepEqual([profile.rating, profile.reviewCount, profile.activeListings, profile.regionIds], [4, 1, 1, [2]]);
  const { body: reviews } = await t.guest.call('GET', `/agents/${s.id}/reviews`);
  assert.deepEqual([reviews.total, reviews.items[0].rating, reviews.items[0].author.id], [1, 4, buyer.id]);

  const { body: found } = await t.guest.call('GET', '/agents?region=2');
  assert.deepEqual(found.items.map((a: any) => a.id), [s.id]);
  assert.equal((await t.guest.call('GET', '/agents?q=%25')).body.total, 0, '% — oddiy belgi');
  await t.db.query('update users set blocked_at = now() where id = $1', [s.id]);
  assert.equal((await t.guest.call('GET', `/agents/${s.id}`)).status, 404);
  assert.equal((await t.guest.call('GET', '/agents?region=2')).body.total, 0);
});

test("mijozlar: faqat rieltor va faqat o'ziniki", async () => {
  assert.equal((await buyer.call('GET', '/me/clients')).body.error, 'agent_only');
  const { body: c } = await seller.call('POST', '/me/clients', { name: 'Malika', phone: '90 000 00 55', intent: 'buy', budget: 70000 });
  assert.deepEqual([c.phone, c.currency, c.status, c.note], ['+998900000055', 'usd', 'new', null]);
  const { body: p } = await seller.call('PATCH', `/me/clients/${c.id}`, { status: 'in_progress', budget: null, agent_id: other.id });
  assert.deepEqual([p.name, p.status, p.budget], ['Malika', 'in_progress', null]);
  assert.equal((await other.call('PATCH', `/me/clients/${c.id}`, { name: 'Boshqa' })).status, 404);
  assert.equal((await other.call('DELETE', `/me/clients/${c.id}`)).status, 404);
  assert.deepEqual((await other.call('GET', '/me/clients')).body, []);
  assert.equal((await seller.call('DELETE', `/me/clients/${c.id}`)).status, 200);
});

test('arizalar: faqat rozilik berilganlari, telefon tarifsiz yashirin', async () => {
  await t.db.query(
    `insert into leads(kind, name, phone, region_id, shared_until) values
     ('mortgage','Ochiq','+998900000012',1, now() + interval '1 day'), ('consultation','Eskirgan','+998900000013',1, now() - interval '1 day'),
     ('mortgage','Roziliksiz','+998900000014',1, null), ('support','Boshqa tur','+998900000015',1, now() + interval '1 day')`);
  const phones = async () => (await seller.call('GET', '/me/leads')).body.items.map((l: any) => l.phone);
  assert.equal((await buyer.call('GET', '/me/leads')).status, 403);
  assert.deepEqual(await phones(), ['+998 90 *** ** 12']);
  assert.equal((await seller.call('GET', '/me/leads?region=2')).body.total, 0);
  await t.db.query(`insert into subscriptions(user_id, plan_code, expires_at) values ($1,'start', now() - interval '1 hour')`, [seller.id]);
  assert.deepEqual(await phones(), ['+998 90 *** ** 12'], 'muddati tugagan tarif raqamni ochmaydi');
  await t.db.query(`update subscriptions set expires_at = now() + interval '1 day' where user_id = $1`, [seller.id]);
  assert.deepEqual(await phones(), ['+998900000012']);
});

test("SSE: xabar ikkala tomonga to'g'ri `mine` bilan boradi, uzilganda obuna tozalanadi", async () => {
  assert.equal((await t.guest.call('GET', '/events')).status, 401);
  const base = await t.app.listen({ port: 0, host: '127.0.0.1' });
  const open = async (phone: string) => {
    const { body: { devCode: code } } = await t.guest.call('POST', '/auth/code', { phone });
    const { headers } = await t.guest.call('POST', '/auth/verify', { phone, code });
    const stop = new AbortController();
    const r = await fetch(`${base}/api/events`, { headers: { cookie: String(headers['set-cookie']).split(';')[0]! }, signal: stop.signal });
    assert.equal(r.headers.get('content-type'), 'text/event-stream');
    assert.equal(r.headers.get('x-accel-buffering'), 'no');
    const cookie = String(headers['set-cookie']).split(';')[0]!;
    const reader = r.body!.getReader(), decoder = new TextDecoder();
    const next = async (): Promise<{ event: string; data: any }> => {
      for (let buf = ''; ;) {
        const m = /event: (\w+)\ndata: (.*)\n\n/.exec(buf);
        if (m) return { event: m[1]!, data: JSON.parse(m[2]!) };
        buf += decoder.decode((await reader.read()).value, { stream: true });
      }
    };
    return { next, cookie, stop: () => stop.abort() };
  };
  const s = await open('+998900000001'), b = await open('+998900000002');
  await buyer.call('POST', '/conversations', { listingId: await listing(seller), body: "Ko'rsam\nbo'ladimi?" });
  const toSeller = await s.next(), toBuyer = await b.next();
  assert.deepEqual([toSeller.event, toSeller.data.body, toSeller.data.mine, toBuyer.data.mine], ['message', "Ko'rsam\nbo'ladimi?", false, true]);
  // O'qilgani yozgan odamga jonli boradi: oxirgi xabari `readAt` bilan. Qayta o'qishda hodisa yo'q.
  const chat = `/conversations/${toBuyer.data.conversationId}`;
  const { body: last } = await buyer.call('POST', `${chat}/messages`, { body: 'Ikkinchisi' });
  await b.next();
  await seller.call('POST', `${chat}/read`);
  await seller.call('POST', `${chat}/read`);
  const read = await b.next();
  assert.deepEqual([read.data.id, read.data.mine, !!read.data.readAt], [last.id, true, true]);
  await buyer.call('POST', `${chat}/messages`, { body: 'Uchinchisi' });
  assert.equal((await b.next()).data.body, 'Uchinchisi');
  s.stop(); b.stop();
  for (let i = 0; i < 50 && emit(buyer.id, 'message', {}); i++) await new Promise((r) => setTimeout(r, 20));
  assert.equal(emit(buyer.id, 'message', {}), false, 'uzilgan ulanish tinglovchi qoldirmaydi');

  // Sahifa tez yopilsa, mijoz sessiya bazadan o'qilayotgan paytda ketib qoladi
  const query = t.db.query;
  t.db.query = (async (sql: string, params?: unknown[]) => { await new Promise((r) => setTimeout(r, 150)); return query(sql, params); }) as typeof query;
  await assert.rejects(fetch(`${base}/api/events`, { headers: { cookie: b.cookie }, signal: AbortSignal.timeout(50) }));
  await new Promise((r) => setTimeout(r, 400));
  t.db.query = query;
  assert.equal(emit(buyer.id, 'message', {}), false, 'javobdan oldin ketgan mijoz ham tinglovchi qoldirmaydi');
});

test("daqiqasiga 30 xabar — ikkala yuborish yo'li uchun umumiy, har foydalanuvchiga alohida", async () => {
  const u = await t.login('+998900000005'), listingId = await listing(seller);
  const { body: c } = await u.call('POST', '/conversations', { listingId, body: 'x' });
  const codes: number[] = [];
  for (let i = 0; i < 31; i++) codes.push((await u.call('POST', `/conversations/${c.id}/messages`, { body: 'x' })).status);
  assert.equal(codes.filter((s) => s === 200).length, 29, 'suhbatni ochgan xabar ham hisobga olinadi');
  assert.equal((await u.call('POST', '/conversations', { listingId, body: 'x' })).body.error, 'rate_limited');
  assert.equal((await seller.call('POST', `/conversations/${c.id}/messages`, { body: 'x' })).status, 200);
});

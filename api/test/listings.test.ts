import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, test } from 'node:test';
import sharp from 'sharp';
import { env } from '../src/env.ts';
import { savePrivate } from '../src/lib/images.ts';
import { expireListings, notifySavedSearches } from '../src/lib/jobs.ts';
import { type Client, type Ctx, setup } from './helpers.ts';

let t: Ctx, owner: Client, buyer: Client, admin: Client;
before(async () => {
  env.uploadDir = mkdtempSync(join(tmpdir(), 'darcha-'));
  t = await setup();
  owner = await t.login('+998900001001');
  buyer = await t.login('+998900001002');
  admin = await t.login('+998900001003', 'admin');
});
after(async () => {
  await t.close();
  rmSync(env.uploadDir, { recursive: true, force: true });
});

const input = (o: Record<string, unknown> = {}) => ({
  deal: 'sale', type: 'apartment', title: 'Yorug\' xonadon, hovlisi yashil', description: 'Derazalari janubga qaragan', price: 50_000, currency: 'usd',
  area: 60, rooms: 2, floor: 3, floors: 9, condition: 'euro', amenities: ['gas', 'parking'], mortgage: false, byOwner: true,
  regionId: 1, districtId: 1, address: 'Bunyodkor ko\'chasi', lat: 41.28, lng: 69.2, contactPhone: '90 000 77 77', photos: ['/uploads/2026/01/a.webp', '/uploads/2026/01/b.webp'], ...o,
});
const activate = (id: number, set = ', bumped_at = now()') => t.db.query(
  `update listings set status = 'active', published_at = now(), expires_at = now() + interval '30 days' ${set} where id = $1`, [id]);
const create = async (who: Client, o = {}) => {
  const r = await who.call('POST', '/listings', input(o));
  assert.equal(r.status, 200, JSON.stringify(r.body));
  return r.body;
};
const publish = async (who: Client, o = {}, set?: string) => { const l = await create(who, o); await activate(l.id, set); return l.id as number; };
const statusOf = async (id: number) => (await t.db.query('select status from listings where id = $1', [id])).rows[0]!.status;
const wipe = () => t.db.query('delete from listings');
const ids = (r: { body: any }) => r.body.items.map((l: any) => l.id);

test("yangi e'lon moderatsiyagacha yashirin, telefon faqat maxsus so'rov orqali beriladi", async () => {
  const l = await create(owner);
  assert.equal(l.status, 'pending');
  assert.deepEqual(l.photos, input().photos);
  assert.deepEqual(l.amenities, ['gas', 'parking']);
  for (const who of [t.guest, buyer]) {
    assert.equal((await who.call('GET', `/listings/${l.id}`)).status, 404);
    assert.equal((await who.call('PUT', `/me/favorites/${l.id}`)).status, who === buyer ? 404 : 401);
  }
  assert.equal((await owner.call('GET', `/listings/${l.id}`)).status, 200);
  assert.equal((await admin.call('GET', `/listings/${l.id}`)).status, 200);

  await activate(l.id);
  await t.guest.call('POST', `/listings/${l.id}/view`);
  await owner.call('POST', `/listings/${l.id}/view`);
  const seen = [await t.guest.call('GET', `/listings/${l.id}`), await t.guest.call('GET', '/listings'), await t.guest.call('GET', '/listings/map'),
    await t.guest.call('GET', '/facade'), await owner.call('GET', '/me/listings')];
  assert.equal(seen[0]!.body.views, 1, "egasining ko'rishi sanalmaydi");
  assert.doesNotMatch(JSON.stringify(seen.map((r) => r.body)), /99890|contact/i);

  assert.equal((await t.guest.call('POST', `/listings/${l.id}/phone`)).status, 401);
  assert.deepEqual((await buyer.call('POST', `/listings/${l.id}/phone`)).body, { phone: '+998900007777' });
  await buyer.call('PUT', `/me/favorites/${l.id}`);
  assert.deepEqual((await owner.call('GET', '/me/interested')).body.map((i: any) => i.kind).sort(), ['favorite', 'phone']);
  assert.deepEqual(ids(await buyer.call('GET', '/me/favorites')), [l.id]);
  assert.equal((await buyer.call('GET', `/listings/${l.id}`)).body.favorite, true);

  const codes = [];
  for (let i = 0; i < 11; i++) codes.push((await owner.call('POST', `/listings/${l.id}/phone`)).status);
  assert.deepEqual(codes, [...Array(10).fill(200), 429]);
  assert.equal((await buyer.call('POST', `/listings/${l.id}/phone`)).status, 200, 'cheklov IP emas, odam boʻyicha');

  await t.db.query(`update listings set expires_at = now() - interval '1 minute' where id = $1`, [l.id]);
  assert.equal((await t.guest.call('GET', `/listings/${l.id}`)).status, 404, "muddati o'tgani ish (job) ishlashidan oldin ham yopiq");
  assert.equal((await buyer.call('GET', '/me/favorites')).body.total, 0);
  await wipe();
});

test("tahrirlash: narx holatni saqlaydi, mazmun qayta moderatsiyaga yuboradi, begona e'lon 404", async () => {
  const id = await publish(owner);
  assert.equal((await owner.call('PATCH', `/listings/${id}`, input({ price: 47_000, currency: 'usd' }))).status, 200);
  assert.equal(await statusOf(id), 'active', "forma hamma maydonni yuborsa ham, faqat narx o'zgargan");
  assert.equal((await owner.call('GET', `/listings/${id}`)).body.price, 47_000);

  for (const [method, path, body] of [['PATCH', '', { price: 1 }], ['POST', '/status', { action: 'archive' }], ['DELETE', '', undefined]] as const) {
    assert.equal((await buyer.call(method, `/listings/${id}${path}`, body)).status, 404);
  }
  assert.equal((await admin.call('PATCH', `/listings/${id}`, { title: 'Moderator tuzatgan sarlavha' })).status, 200);
  assert.equal(await statusOf(id), 'active');

  assert.deepEqual((await owner.call('PATCH', `/listings/${id}`, { regionId: 2 })).body.fields, { districtId: 'unknown' }, 'tuman eski hududda qolib ketmaydi');
  assert.deepEqual((await owner.call('PATCH', `/listings/${id}`, { floors: 2 })).body.fields, { floor: 'too_high' });
  assert.equal((await owner.call('PATCH', `/listings/${id}`, { photos: ['https://yomon.example/a.webp'] })).status, 422);
  assert.equal(await statusOf(id), 'active', "rad etilgan tahrir hech narsani o'zgartirmaydi");

  await owner.call('PATCH', `/listings/${id}`, { photos: ['/uploads/2026/01/b.webp', '/uploads/2026/01/c.webp'] });
  assert.equal(await statusOf(id), 'pending');
  assert.deepEqual((await owner.call('GET', `/listings/${id}`)).body.photos, ['/uploads/2026/01/b.webp', '/uploads/2026/01/c.webp']);
  await wipe();
});

test("e'lonlar chegarasi: parallel so'rovlar, qoralama va tarif", async () => {
  const all = await Promise.all(Array.from({ length: 8 }, () => owner.call('POST', '/listings', input())));
  assert.equal(all.filter((r) => r.status === 200).length, 5);
  assert.ok(all.filter((r) => r.status !== 200).every((r) => r.status === 409 && r.body.error === 'listing_limit'));

  const draft = await create(owner, { draft: true });
  assert.equal(draft.status, 'draft');
  assert.equal((await owner.call('POST', `/listings/${draft.id}/status`, { action: 'publish' })).body.error, 'listing_limit');
  assert.equal((await owner.call('PATCH', `/listings/${draft.id}`, { draft: false })).body.error, 'listing_limit');
  const rejected = (await owner.call('GET', '/me/listings?status=pending')).body.items[0].id;
  await t.db.query(`update listings set status = 'rejected', reject_reason = 'surat' where id = $1`, [rejected]);
  assert.equal((await owner.call('POST', `/listings/${draft.id}/status`, { action: 'publish' })).status, 200);
  assert.equal((await owner.call('PATCH', `/listings/${rejected}`, { title: 'Yangilangan sarlavha' })).body.error, 'listing_limit');

  await t.db.query(`insert into subscriptions(user_id, plan_code, expires_at) values ($1, 'start', now() + interval '1 day')`, [owner.id]);
  assert.equal((await owner.call('PATCH', `/listings/${rejected}`, { title: 'Yangilangan sarlavha' })).status, 200);
  const l = (await owner.call('GET', `/listings/${rejected}`)).body;
  assert.deepEqual([l.status, l.rejectReason], ['pending', null]);
  await wipe();
});

test("uzaytirish moderatsiyani aylanib o'tishga yo'l qo'ymaydi", async () => {
  const id = await publish(owner);
  const act = (action: string) => owner.call('POST', `/listings/${id}/status`, { action });
  const expire = async () => {
    await t.db.query(`update listings set status = 'active', published_at = now() - interval '30 days', expires_at = now() - interval '1 hour' where id = $1`, [id]);
    await expireListings(t.db);
    assert.equal(await statusOf(id), 'archived');
  };
  await expire();
  assert.equal((await act('renew')).status, 200);
  assert.equal(await statusOf(id), 'active');
  for (let i = 0; i < 4; i++) await act('renew');
  const { rows: [r] } = await t.db.query(`select expires_at <= now() + interval '60 days' capped from listings where id = $1`, [id]);
  assert.equal(r!.capped, true);

  await act('archive');
  assert.equal((await act('renew')).body.error, 'bad_status', "qo'lda yopilgani faqat moderatsiya orqali qaytadi");

  await expire();
  await owner.call('PATCH', `/listings/${id}`, { title: 'Butunlay boshqa mazmun' });
  assert.equal(await statusOf(id), 'archived');
  assert.equal((await act('renew')).body.error, 'bad_status');
  assert.equal((await act('publish')).status, 200);
  assert.equal(await statusOf(id), 'pending');
  await wipe();
});

test('qidiruv: valyuta, xonalar, matn, TOP tartibi, xarita, sanoq va fasad', async () => {
  const usd = await publish(owner, { price: 50_000, rooms: 2, floor: 3 });
  const uzs = await publish(owner, { price: 300_000_000, currency: 'uzs', rooms: 7, floor: 3, districtId: 2, title: '100% yangi ta\'mir' }); // 25 000 $
  const top = await publish(owner, { price: 90_000, rooms: 5, floor: 4, lat: null, lng: null }, `, top_until = now() + interval '1 day', bumped_at = now() - interval '9 days'`);
  const vip = await publish(owner, { price: 70_000, rooms: 3, floor: 3, regionId: 2, districtId: 3 }, `, vip_until = now() + interval '1 day', bumped_at = now() - interval '9 days'`);
  const q = async (s: string) => ids(await t.guest.call('GET', `/listings?${s}`));

  assert.equal((await q('sort=cheap')).join(), [top, uzs, usd, vip].join(), 'TOP birinchi, keyin narx bitta valyutada solishtiriladi');
  assert.deepEqual(await q('priceTo=30000'), [uzs]);
  assert.deepEqual(await q('priceFrom=0&priceTo=360000000&currency=uzs'), [uzs]);
  assert.deepEqual((await q('rooms=5')).sort(), [uzs, top].sort(), '5 = 5 va undan ko\'p');
  assert.deepEqual(await q('q=100%25'), [uzs], '% belgisi shablon emas');
  assert.deepEqual(await q('vip=1'), [vip]);
  assert.equal((await t.guest.call('GET', '/listings?region=99999999999')).status, 422);
  assert.deepEqual((await t.guest.call('GET', '/listings?q=a%00')).body.fields, { q: 'chars' }, 'baza qabul qilmaydigan belgi 500 bermaydi');
  const page2 = (await t.guest.call('GET', '/listings?sort=cheap&limit=3&page=2')).body;
  assert.deepEqual([page2.total, page2.items.length], [4, 1]);

  const map = (await t.guest.call('GET', '/listings/map?bbox=69,41,70,42')).body;
  assert.equal(map.total, 3, 'koordinatasiz e\'lon xaritada yo\'q');
  assert.deepEqual(Object.keys(map.points[0]).sort(), ['currency', 'id', 'lat', 'lng', 'price', 'vip']);
  assert.deepEqual((await t.guest.call('GET', '/listings/counts')).body, { byDistrict: { 1: 2, 2: 1, 3: 1 }, byRegion: { 1: 3, 2: 1 } });
  assert.deepEqual((await t.guest.call('GET', '/listings/counts?region=2')).body, { byDistrict: { 3: 1 }, byRegion: { 2: 1 } });

  const facade = (await t.guest.call('GET', '/facade')).body;
  assert.equal(facade.total, 4);
  assert.equal(facade.windows[0].id, vip);
  assert.deepEqual(facade.windows.slice(1, 3).map((w: any) => w.floor).sort(), [3, 4], 'qavatlar navbat bilan');
  assert.equal(facade.windows[0].photo, '/uploads/2026/01/a.webp');

  const near = await publish(owner, { price: 55_000 });
  const similar = (await t.guest.call('GET', `/listings/${usd}/similar`)).body;
  assert.deepEqual(similar.map((l: any) => l.id), [near], "narxi ikki barobar farq qiladigan va boshqa hududdagilar o'xshash emas");
  await wipe();
});

test('saqlangan qidiruv yangi mos e\'lonlar haqida bir marta xabar beradi', async () => {
  const bad = await buyer.call('POST', '/me/searches', { name: 'x', query: { rooms: 'ko\'p' } });
  assert.deepEqual([bad.status, Object.keys(bad.body.fields)], [422, ['rooms']]);
  const { body: s } = await buyer.call('POST', '/me/searches', { name: 'Ikki xonali', query: { rooms: '2', region: '1', page: '3', constructor: 'x' } });
  assert.deepEqual([s.query, s.notify, s.newCount], [{ rooms: '2', region: '1' }, true, 0]);

  await publish(owner, { rooms: 2 });
  await publish(owner, { rooms: 4 });
  await publish(buyer, { rooms: 2 });
  assert.equal((await buyer.call('GET', '/me/searches')).body[0].newCount, 1, "o'z e'loni hisoblanmaydi");
  await notifySavedSearches(t.db);
  await notifySavedSearches(t.db);
  const { rows } = await t.db.query(`select user_id, data from notifications where type = 'saved_search'`);
  assert.deepEqual(rows, [{ user_id: buyer.id, data: { searchId: s.id, name: 'Ikki xonali', count: 1 } }]);

  assert.equal((await owner.call('PATCH', `/me/searches/${s.id}`, { notify: false })).status, 404);
  const sent = async () => (await t.db.query(`select (data->>'count')::int n from notifications where type = 'saved_search' order by id`)).rows.map((r) => r.n);
  for (let i = 0; i < 2; i++) { await publish(owner, { rooms: 2 }); await notifySavedSearches(t.db); }
  assert.deepEqual(await sent(), [1], "oldingisi o'qilmaguncha yangisi yuborilmaydi");
  await buyer.call('POST', '/notifications/read');
  await notifySavedSearches(t.db);
  assert.deepEqual(await sent(), [1, 2], "o'qilgach, orada chiqqanlari yo'qolmaydi");
  await buyer.call('POST', `/me/searches/${s.id}/seen`);
  await publish(owner, { rooms: 2 });
  await notifySavedSearches(t.db);
  assert.deepEqual(await sent(), [1, 2, 1], "qidiruvni ochish uning xabarini ham o'qilgan qiladi");
  await buyer.call('POST', '/notifications/read');

  await buyer.call('PATCH', `/me/searches/${s.id}`, { notify: false });
  await publish(owner, { rooms: 2 });
  await buyer.call('PATCH', `/me/searches/${s.id}`, { notify: true });
  await notifySavedSearches(t.db);
  assert.deepEqual(await sent(), [1, 2, 1], "o'chirib qo'yilgan paytda chiqqanlari yangi deb yuborilmaydi");
  for (const query of [{ rooms: Array(500).fill('1').join() }, { q: 'a\ud800' }]) assert.equal((await buyer.call('POST', '/me/searches', { name: 'x', query })).status, 422);

  await buyer.call('PATCH', `/me/searches/${s.id}`, { notify: false });
  await buyer.call('POST', `/me/searches/${s.id}/seen`);
  const [after] = (await buyer.call('GET', '/me/searches')).body;
  assert.deepEqual([after.name, after.notify, after.newCount], ['Ikki xonali', false, 0]);
  await wipe();
});

test('surat yuklash: aylantiriladi, metama\'lumot o\'chadi, rasm bo\'lmagan fayl rad etiladi', async () => {
  const upload = async (who: Client, data: Buffer) => {
    const form = new FormData();
    form.set('file', new Blob([new Uint8Array(data)]), 'surat.jpg');
    const r = new Response(form);
    return who.call('POST', '/uploads', Buffer.from(await r.arrayBuffer()), { 'content-type': r.headers.get('content-type')! });
  };
  const photo = await sharp({ create: { width: 2400, height: 1200, channels: 3, background: '#c86' } })
    .withExif({ IFD0: { Copyright: 'maxfiy' }, IFD3: { GPSLatitudeRef: 'N' } }).withMetadata({ orientation: 6 }).jpeg().toBuffer();

  assert.equal((await upload(t.guest, photo)).status, 401);
  const { status, body } = await upload(owner, photo);
  assert.equal(status, 200);
  assert.match(body.url, /^\/uploads\/\d{4}\/\d\d\/[0-9a-f-]{36}\.webp$/);
  const file = (url: string) => sharp(readFileSync(join(env.uploadDir, url.replace('/uploads/', '')))).metadata();
  const large = await file(body.url), small = await file(body.url.replace('.webp', '_s.webp'));
  assert.deepEqual([large.format, large.width, large.height, large.exif, large.orientation], ['webp', 800, 1600, undefined, undefined]);
  assert.equal(small.height, 640);
  assert.equal((await t.app.inject(body.url)).statusCode, 200);

  // Fayl oxirgi e'lon undan voz kechganda o'chadi, birov ishlatib turganda emas.
  const onDisk = (url: string) => [url, url.replace('.webp', '_s.webp')].map((u) => existsSync(join(env.uploadDir, u.replace('/uploads/', ''))));
  const second = (await upload(owner, photo)).body.url;
  const a = await create(owner, { photos: [body.url, second] }), b = await create(owner, { photos: [body.url] });
  await owner.call('PATCH', `/listings/${a.id}`, { photos: [body.url] });
  assert.deepEqual([onDisk(second), onDisk(body.url)], [[false, false], [true, true]]);
  await owner.call('DELETE', `/listings/${a.id}`);
  assert.deepEqual(onDisk(body.url), [true, true]);
  assert.equal((await admin.call('DELETE', `/admin/listings/${b.id}`)).status, 200);
  assert.deepEqual(onDisk(body.url), [false, false]);

  for (const junk of [Buffer.from('<?php echo 1;'), Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="9" height="9"/>'), photo.subarray(0, 900)]) {
    const r = await upload(owner, junk);
    assert.deepEqual([r.status, r.body.fields], [422, { file: 'photo' }]);
  }
  assert.equal((await owner.call('POST', '/uploads', {})).body.fields.file, 'required');
  const big = await upload(owner, Buffer.alloc(12_000_001));
  assert.deepEqual([big.status, big.body.error], [413, 'too_large']);

  const key = await savePrivate(photo);
  assert.ok(existsSync(join(env.uploadDir, 'private', key)));
  for (const path of [`/uploads/private/${key}`, `/uploads//private/${key}`, `/uploads/x/..%2fprivate/${key}`, `/uploads/%70rivate/${key}`]) {
    assert.notEqual((await t.app.inject(path)).statusCode, 200, path);
  }
});

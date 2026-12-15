import assert from 'node:assert/strict';
import { test } from 'node:test';
import { seedGeo } from '../seed/geo.ts';
import { refreshJoymee, seedJoymee, toListing } from '../seed/joymee.ts';
import { createDb } from '../src/db.ts';

const ad = (over: object = {}) => ({
  id: 1, title: '3 xonali kvartira', description: '', deal_type: 3, property_type: 1, advertiser_type: 1, phone_number: '+998901112233',
  region: { name: 'Toshkent shahri' }, district: { name: 'Yangihayot tumani' }, pricing: { price: '80000.00', currency: 2 }, media: [],
  seller: { id: 55, first_name: 'Ali', last_name: '', username: 'ali', is_verified: false },
  detail: { area_m2: '74.00', repair: 4, room_quantity: 3, floor_number: 6, floors_count: 7 }, ads_at: '2026-09-16T16:19:11+05:00', ...over,
});
const plot = (title: string, detail: object, over: object = {}) => toListing(ad({ title, property_type: 2, detail, ...over }));

test("joymee kodlari darcha maydonlariga to'g'ri o'tadi", () => {
  const l = toListing(ad())!;
  assert.deepEqual([l.deal, l.type, l.condition, l.currency, l.price, l.area, l.region_id, l.district_id, l.by_owner],
    ['sale', 'apartment', 'euro', 'usd', 80000, 74, 1, 110, true]);
  assert.equal(toListing(ad({ detail: { repair: 1 } }))!.condition, 'needs');
  assert.equal(toListing(ad({ detail: { repair: 2 } }))!.condition, null);
});

test('hovli va yer ajratiladi, sotix m² ga aylanadi', () => {
  const pick = (l: ReturnType<typeof toListing>) => [l!.type, l!.area];
  assert.deepEqual(pick(plot('YER SOTILADI', { area_m2: '5.70', floors_count: null })), ['land', 570]);
  assert.deepEqual(pick(plot('Uy qurish uchun yer', { area_m2: '6.00' })), ['land', 600]);
  assert.deepEqual(pick(plot('Земля 3 сотки', { area_m2: '300.00' })), ['land', 300]);
  assert.deepEqual(pick(plot('Arzonga xovli uy', { area_m2: '9.00' })), ['house', null]);
  assert.deepEqual(pick(plot('Частный участок с домом', { area_m2: '5.00', floors_count: 2 })), ['house', null]);
  assert.deepEqual(pick(plot('Кибрай', { area_m2: null }, { deal_type: 1 })), ['house', null]);
});

test("ko'rsatib bo'lmaydigan e'lon olinmaydi", () => {
  for (const over of [{ property_type: 3 }, { region: { name: 'Dubai' } }, { pricing: { price: null } }, { phone_number: null }, { seller: null }]) assert.equal(toListing(ad(over)), null);
});

test("qayta ishga tushsa faqat yangisi qo'shiladi, boshqalarning e'loniga tegilmaydi", async (t) => {
  const ads = [ad({ id: 1 }), ad({ id: 2, property_type: 3 }), ad({ id: 3, seller: { ...ad().seller, id: 56, is_verified: true } })];
  t.mock.method(globalThis, 'fetch', async (url: string) => {
    const id = Number(/announcement\/(\d+)\//.exec(url)?.[1]);
    return Response.json(id ? ads.find((a) => a.id === id) : { total_pages: 1, results: ads.map((a) => ({ id: a.id })) });
  });
  const db = await createDb('pglite://memory');
  await seedGeo(db);
  await db.query(`insert into users(phone, name) values ('+998880000055', 'Haqiqiy odam')`);
  await db.query(`insert into listings(user_id, deal, type, title, price, currency, region_id) select id, 'sale', 'house', 'Oniki', 1, 'usd', 1 from users`);

  assert.equal(await seedJoymee(db, 1), 1);
  assert.equal(await seedJoymee(db, 5), 1);
  assert.equal(await seedJoymee(db, 5), 0);
  const { rows } = await db.query('select l.title, j.joymee_id from listings l left join joymee_listings j on j.listing_id = l.id order by l.id');
  assert.deepEqual(rows.map((r) => r.joymee_id), [null, 1, 3]);
  const { rows: sellers } = await db.query(`select verified_at is not null verified from users where phone like '+99800%' order by phone`);
  assert.deepEqual(sellers.map((r) => r.verified), [false, true], "belgi faqat joymee'da tasdiqlanganga beriladi");
  await db.close();
});

test("VIP, TOP va rieltorlar joymee'dan olinadi, eskirgan belgi yechiladi", async (t) => {
  const ads = [ad({ id: 1 }), ad({ id: 2 }), ad({ id: 3 }), ad({ id: 9, advertiser_type: 2, seller: { ...ad().seller, id: 77 } })];
  let top = [{ id: 1, subscription: 2 }, { id: 2, subscription: 3 }];
  t.mock.method(globalThis, 'fetch', async (url: string) => {
    const id = Number(/announcement\/(\d+)\//.exec(url)?.[1]);
    if (id) return Response.json(ads.find((a) => a.id === id));
    return Response.json({ total_pages: 1, results: url.includes('/vip/') ? [{ id: 9, subscription: 'VIP' }] : url.includes('is_top') ? top : [{ id: 1 }, { id: 2 }, { id: 3 }] });
  });
  const db = await createDb('pglite://memory');
  await seedGeo(db);
  await seedJoymee(db, 3);
  const marks = async () => (await db.query(`select j.joymee_id id, l.vip_until is not null vip, l.top_until is not null top, u.role from listings l
    join joymee_listings j on j.listing_id = l.id join users u on u.id = l.user_id where l.vip_until is not null or l.top_until is not null order by 1`)).rows;

  assert.deepEqual(await refreshJoymee(db), { vip: 1, top: 1, agents: 1 });
  assert.deepEqual(await marks(), [{ id: 1, vip: false, top: true, role: 'user' }, { id: 9, vip: true, top: false, role: 'agent' }]);
  top = [{ id: 3, subscription: 2 }];
  assert.deepEqual(await refreshJoymee(db), { vip: 1, top: 1, agents: 1 });
  assert.deepEqual((await marks()).map((r) => r.id), [3, 9]);
  await db.close();
});

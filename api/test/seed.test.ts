import assert from 'node:assert/strict';
import { test } from 'node:test';
import { POOL, photoUrl } from '../seed/art.ts';
import { dropDemo, seedDemo } from '../seed/demo.ts';
import { REGIONS, seedGeo } from '../seed/geo.ts';
import { createDb } from '../src/db.ts';

// setup() o'zining 2 ta hududini qo'shadi, shuning uchun bu yerda bo'sh baza olinadi.
test('seedGeo qayta ishga tushsa ham natija bir xil, tahrirlangan yozuv asl holiga keladi', async () => {
  const db = await createDb('pglite://memory');
  const dump = async () => [(await db.query('select * from regions order by id')).rows, (await db.query('select * from districts order by id')).rows];
  await seedGeo(db);
  const first = await dump();
  assert.equal(first[0]!.length, 14);
  assert.equal(first[1]!.filter((d) => d.region_id === 1).length, 12, 'Toshkent shahrida 12 tuman');
  await db.query(`update districts set name_uz = 'xato' where id = 102`);
  await seedGeo(db);
  assert.deepEqual(await dump(), first);
  await db.close();
});

test("ma'lumotnoma yaxlit: bog'lanish, slug va koordinatalar", () => {
  const regionIds = new Set(REGIONS.map((r) => r.id));
  const all = REGIONS.flatMap((r) => r.districts);
  assert.equal(new Set(all.map((d) => d.id)).size, all.length, "tuman id'lari yagona");
  assert.equal(new Set(REGIONS.map((r) => r.slug)).size, REGIONS.length);
  for (const r of REGIONS) {
    assert.equal(new Set(r.districts.map((d) => d.slug)).size, r.districts.length, `${r.slug}: sluglar yagona`);
    for (const p of [r, ...r.districts]) {
      assert.match(p.slug, /^[a-z0-9-]+$/);
      assert.ok(p.lat > 37.1 && p.lat < 45.6 && p.lng > 55.9 && p.lng < 73.2, `${p.name.uz}: koordinata O'zbekistondan tashqarida`);
    }
    for (const d of r.districts) {
      assert.ok(regionIds.has(d.regionId));
      assert.equal(Math.floor(d.id / 100), d.regionId, `${d.name.uz}: id viloyatga mos emas`);
    }
  }
});

test("demo ma'lumot o'ziga zid emas: balans = daftar, rasm = xona soni, ikkinchi marta yozilmaydi", async () => {
  const db = await createDb('pglite://memory');
  const count = async (sql: string, params?: unknown[]) => (await db.query<{ n: number }>(`select count(*) n from ${sql}`, params)).rows[0]!.n;
  await seedGeo(db);
  assert.equal(await seedDemo(db), true);
  assert.equal(await count(`listings where status = 'active' and expires_at > now()`), 240);
  assert.equal(await count(`listings where status = 'active' and region_id = 1`), 120);

  assert.equal(await count('users u where balance <> coalesce((select sum(amount) from ledger l where l.user_id = u.id), 0)'), 0, 'balans daftarga teng');
  assert.equal(await count(`payments p where state = 'paid' and not exists (select 1 from ledger l where l.payment_id = p.id and l.amount = p.amount)`), 0);
  assert.equal((await db.query(`select (select sum(amount) from donations) + (select sum(amount) from ledger where kind = 'donation') diff`)).rows[0]!.diff * 1, 0, 'homiylik daftarga teng');

  assert.equal(await count('listings l join districts d on d.id = l.district_id where d.region_id <> l.region_id or floor > floors or floors > 16'), 0);
  assert.equal(await count(`listings l where 3 > (select count(*) from listing_photos p where p.listing_id = l.id) or 6 < (select count(*) from listing_photos p where p.listing_id = l.id)`), 0);
  assert.equal(await count('listing_photos where url <> all($1)', [Object.keys(POOL).map(photoUrl)]), 0, 'har bir rasm chiziladigan to\'plamda bor');
  assert.equal(await count(`listings l join listing_photos p on p.listing_id = l.id where p.url like '%/plan-%' and p.url not like '%/plan-' || coalesce(l.rooms, 0) || '-%'`), 0, 'reja xona soniga mos');
  assert.equal(await count(`users where phone !~ '^\\+99890000[0-9]{4}$'`), 0, 'faqat demo raqamlar');

  const before = await count('listings');
  await seedGeo(db);
  assert.equal(await seedDemo(db), false);
  assert.equal(await count('listings'), before);

  const articles = await count('articles');
  await db.query(`insert into users(phone, name) values ('+998901234567', 'Haqiqiy odam')`);
  await db.query(`insert into listings(user_id, deal, type, title, price, currency, region_id) select id, 'sale', 'house', 'Oniki', 1, 'usd', 1 from users where phone = '+998901234567'`);
  assert.equal(await dropDemo(db), 39);
  assert.deepEqual((await db.query('select phone from users order by phone')).rows.map((r) => r.phone), ['+998900000001', '+998901234567'], 'administrator va haqiqiy odam qoladi');
  assert.deepEqual((await db.query('select title from listings')).rows.map((r) => r.title), ['Oniki']);
  for (const table of ['payments', 'ledger', 'donations', 'leads', 'conversations', 'reviews']) assert.equal(await count(table), 0, table);
  assert.equal(await count('articles'), articles);
  assert.equal(await dropDemo(db), 0);
  await db.close();
});

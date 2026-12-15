import assert from 'node:assert/strict';
import { rm } from 'node:fs/promises';
import { join } from 'node:path';
import { after, before, test } from 'node:test';
import sharp from 'sharp';
import { env } from '../src/env.ts';
import { type Client, type Ctx, setup } from './helpers.ts';

let t: Ctx, admin: Client, user: Client;
before(async () => {
  t = await setup();
  admin = await t.login('+998900000001', 'admin');
  user = await t.login('+998900000002');
});
after(() => t.close());

const l10n = (s: string) => ({ uz: `${s} uz`, ru: `${s} ru`, en: `${s} en` });

test("maqolalar: qoralama ommaga ko'rinmaydi, slug yagona, nashr sanasi saqlanadi", async () => {
  const input = { slug: 'uy-tanlash', category: 'advice', title: l10n('Uy'), summary: l10n('Qisqa'), body: l10n('# Matn') };
  for (const slug of ['Uy-Tanlash', 'уй', 'a--b', '-a', 'a/b']) {
    assert.equal((await admin.call('POST', '/admin/articles', { ...input, slug })).body.fields?.slug, 'slug', slug);
  }
  const { body: a } = await admin.call('POST', '/admin/articles', input);
  assert.equal(a.published, false);
  assert.equal((await t.guest.call('GET', '/articles/uy-tanlash')).status, 404);
  assert.equal((await t.guest.call('GET', '/articles')).body.total, 0);
  assert.deepEqual((await t.guest.call('GET', '/sitemap')).body.articles, []);
  assert.equal((await admin.call('POST', '/admin/articles', input)).body.error, 'slug_taken');

  const { body: pub } = await admin.call('PATCH', `/admin/articles/${a.id}`, { published: true });
  assert.ok(pub.publishedAt);
  const { body: edited } = await admin.call('PATCH', `/admin/articles/${a.id}`, { published: true, title: l10n('Yangi') });
  assert.equal(edited.publishedAt, pub.publishedAt);
  assert.equal(edited.body.ru, '# Matn ru', "yuborilmagan maydon o'zgarmaydi");
  assert.equal((await t.guest.call('GET', '/articles/uy-tanlash')).body.title.en, 'Yangi en');
  assert.equal((await t.guest.call('GET', '/articles?category=advice')).body.total, 1);
  assert.equal((await t.guest.call('GET', '/articles?category=market')).body.total, 0);
  assert.equal((await t.guest.call('GET', '/sitemap')).body.articles[0].slug, 'uy-tanlash');

  await admin.call('POST', '/admin/articles', { ...input, slug: 'ikkinchi' });
  assert.equal((await admin.call('PATCH', `/admin/articles/${a.id}`, { slug: 'ikkinchi' })).body.error, 'slug_taken');
  assert.equal((await admin.call('DELETE', `/admin/articles/${a.id}`)).status, 200);
  assert.equal((await admin.call('GET', `/admin/articles/${a.id}`)).status, 404);
});

test("ariza: rozilik muddati, hudud tekshiruvi, adminga xabar, soatiga 5 ta", async () => {
  const lead = { kind: 'consultation', name: 'Sinov Mijoz', phone: '90 000 00 03' };
  assert.equal((await t.guest.call('POST', '/leads', { ...lead, regionId: 1, districtId: 3 })).body.fields.regionId, 'invalid', 'tuman boshqa hududniki');
  assert.equal((await t.guest.call('POST', '/leads', { ...lead, regionId: 1, districtId: 2 })).status, 200);
  assert.equal((await user.call('POST', '/leads', { ...lead, share: true, comment: '' })).status, 200);
  const { rows } = await t.db.query(
    `select user_id, phone, comment, shared_until, shared_until between now() + interval '29 days' and now() + interval '31 days' ok from leads order by id`);
  assert.deepEqual([rows[0]!.user_id, rows[0]!.shared_until, rows[0]!.phone], [null, null, '+998900000003']);
  assert.deepEqual([rows[1]!.user_id, rows[1]!.ok, rows[1]!.comment], [user.id, true, null]);
  const { rows: notes } = await t.db.query(`select user_id from notifications where type = 'lead'`);
  assert.deepEqual(notes.map((n) => n.user_id), [admin.id, admin.id]);

  assert.deepEqual((await t.guest.call('POST', '/leads', { ...lead, regionId: 99_999_999_999 })).status, 422);
  assert.deepEqual((await t.guest.call('POST', '/leads', { ...lead, name: 'Ali\0' })).body.fields, { name: 'chars' });
  assert.equal((await t.guest.call('POST', '/leads', lead)).status, 429);
});

test('tasdiqlash: yopiq fayl faqat adminga, kutilayotgan ariza bitta', async () => {
  const png = await sharp({ create: { width: 8, height: 8, channels: 3, background: '#336699' } }).png().toBuffer();
  const form = () => { const f = new FormData(); f.append('file', new Blob([new Uint8Array(png)], { type: 'image/png' }), 'hujjat.png'); return f; };
  assert.equal((await t.guest.call('POST', '/uploads/private', form())).status, 401);
  assert.deepEqual((await user.call('POST', '/uploads/private', {})).body.fields, { file: 'required' });
  const { status, body: { key } } = await user.call('POST', '/uploads/private', form());
  assert.equal(status, 200);
  try {
    assert.equal((await user.call('GET', '/me/verification')).body, null);
    for (const bad of ['../x.webp', `/uploads/private/${key}`, 'a.webp', `${key}/..`]) {
      assert.equal((await user.call('POST', '/me/verification', { kind: 'person', files: [bad] })).status, 422, bad);
    }
    assert.equal((await user.call('POST', '/me/verification', { kind: 'person', files: [key] })).status, 200);
    assert.equal((await user.call('POST', '/me/verification', { kind: 'person', files: [key] })).body.error, 'verification_pending');
    assert.deepEqual((await user.call('GET', '/me/verification')).body.files, [key]);

    const file = await admin.call('GET', `/admin/files/${key}`);
    assert.equal(file.status, 200);
    assert.equal(file.headers['cache-control'], 'private, no-store');
    assert.equal(file.headers['content-type'], 'image/webp');
    assert.equal((await user.call('GET', `/admin/files/${key}`)).status, 403, "hatto egasi ham admin yo'lidan ololmaydi");
    assert.equal((await t.app.inject(`/uploads/private/${key}`)).statusCode, 404, 'ommaviy papkadan berilmaydi');
    assert.equal((await admin.call('GET', '/admin/files/..%2F..%2Fpackage.json')).status, 422);
    assert.equal((await admin.call('GET', '/admin/files/00000000-0000-0000-0000-000000000000.webp')).status, 404);
  } finally {
    await rm(join(env.uploadDir, 'private', key), { force: true });
  }
});

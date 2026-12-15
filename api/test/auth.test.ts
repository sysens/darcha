import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { type Ctx, setup } from './helpers.ts';

let t: Ctx;
before(async () => { t = await setup(); });
after(() => t.close());

test("kod bilan kirish, noto'g'ri kod va urinishlar chegarasi", async () => {
  const phone = '+998901112233';
  const { body: { devCode } } = await t.guest.call('POST', '/auth/code', { phone: '90 111-22-33' });
  assert.match(devCode, /^\d{6}$/);
  assert.equal((await t.guest.call('POST', '/auth/code', { phone })).body.error, 'code_recent');

  const wrong = devCode === '111111' ? '222222' : '111111';
  for (let i = 0; i < 5; i++) assert.equal((await t.guest.call('POST', '/auth/verify', { phone, code: wrong })).body.error, 'code_wrong');
  assert.equal((await t.guest.call('POST', '/auth/verify', { phone, code: devCode })).body.error, 'code_expired', "5 xatodan keyin to'g'ri kod ham o'tmaydi");
  assert.equal((await t.guest.call('POST', '/auth/code', { phone: '123' })).body.fields.phone, 'phone');
});

test('profil, sessiyalar, chiqish', async () => {
  const u = await t.login('+998901112244');
  assert.equal((await t.guest.call('GET', '/me')).status, 401);
  const me = await u.call('PATCH', '/me', { name: 'Aziza', role: 'agent', balance: 999 });
  assert.equal(me.body.name, 'Aziza');
  assert.equal(me.body.role, 'agent');
  assert.equal(me.body.balance, 0, "ruxsat etilmagan maydon e'tiborsiz qoldiriladi");
  assert.equal((await u.call('PATCH', '/me', { role: 'admin' })).status, 422);
  const { body: s } = await u.call('GET', '/me/sessions');
  assert.equal(s.length, 1);
  assert.equal(s[0].current, true);
  await u.call('POST', '/auth/logout');
  assert.equal((await u.call('GET', '/me')).status, 401);
});

test('ikki bosqichli himoya: parol va tiklash kodi', async () => {
  const phone = '+998901112255';
  const u = await t.login(phone);
  const { body: { recovery } } = await u.call('POST', '/me/two-factor', { password: 'juda-maxfiy-1' });
  const { body: { devCode: code } } = await t.guest.call('POST', '/auth/code', { phone });
  const first = await t.guest.call('POST', '/auth/verify', { phone, code });
  assert.deepEqual(first.body, { ok: false, twoFactor: true });
  assert.equal(first.headers['set-cookie'], undefined, 'parolsiz sessiya ochilmaydi');
  assert.equal((await t.guest.call('POST', '/auth/two-factor', { phone, code, password: 'xato' })).body.error, 'password_wrong');
  assert.equal((await t.guest.call('POST', '/auth/two-factor', { phone, code, recovery: '0000-0000-0000' })).body.error, 'recovery_wrong');
  assert.equal((await t.guest.call('POST', '/auth/two-factor', { phone, code, recovery })).body.ok, true);
});

test("bitta raqamga soatiga 10 tadan ko'p SMS ketmaydi, IP almashsa ham", async () => {
  const codes: number[] = [];
  for (let i = 0; i < 12; i++) {
    // Yozuv har xil bo'lsa ham raqam bitta
    const r = await t.app.inject({ method: 'POST', url: '/api/auth/code', payload: { phone: i % 2 ? '90 111-22-66' : '+998901112266' }, remoteAddress: `10.0.${i}.1` });
    codes.push(r.statusCode);
    await t.db.query(`update otps set sent_at = now() - interval '61 seconds' where phone = '+998901112266'`);
  }
  assert.deepEqual(codes, [...Array(10).fill(200), 429, 429]);
});

test('kod bir martalik, himoyani parallel yoqish bitta tiklash kodini beradi', async () => {
  const phone = '+998901112277';
  const { body: { devCode: code } } = await t.guest.call('POST', '/auth/code', { phone });
  const logins = await Promise.all([1, 2, 3].map(() => t.guest.call('POST', '/auth/verify', { phone, code })));
  assert.deepEqual(logins.map((r) => r.status).sort(), [200, 422, 422], 'bitta kod — bitta sessiya');
  const cookie = String(logins.find((r) => r.status === 200)!.headers['set-cookie']).split(';')[0]!;

  const on = await Promise.all([1, 2, 3].map(() => t.guest.call('POST', '/me/two-factor', { password: 'juda-maxfiy-1' }, { cookie })));
  assert.deepEqual(on.map((r) => r.status).sort(), [200, 409, 409], "foydalanuvchi ishlamaydigan tiklash kodini ko'rmaydi");
});

test("boshqa saytdan kelgan so'rov rad etiladi", async () => {
  assert.equal((await t.guest.call('POST', '/auth/logout', {}, { origin: 'https://yomon.example' })).body.error, 'bad_origin');
});

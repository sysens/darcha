import assert from 'node:assert/strict';
import { test } from 'node:test';
import { nextPath } from '../src/components/auth/next-path.ts';
import { blank, caretAt, fromListing, groupInterested, move, phoneDigits, phoneMask, priceDigits, toInput } from '../src/components/sell/form.ts';

test('next: faqat shu saytdagi yo\'l', () => {
  for (const ok of ['/post', '/ru/search?deal=sale&rooms=1,2', '/account/listings#a']) assert.equal(nextPath(ok), ok);
  for (const bad of [undefined, '', 'post', 'https://yomon.uz', '//yomon.uz', '/\\yomon.uz', '/\t/yomon.uz', '/.//yomon.uz', 'javascript:alert(1)', ['/a', '/b']]) assert.equal(nextPath(bad), '/account', String(bad));
});

test('telefon: istalgan shakldan 9 raqam', () => {
  for (const raw of ['+998 (90) 123-45-67', '998901234567', '90 123 45 67', '901234567', '+998 +998 90 123 45 67', '+998 998901234567', '+998 00998901234567']) assert.equal(phoneDigits(raw), '901234567', raw);
  assert.equal(phoneDigits('+99', '90'), '90'); // prefiksni o'chirib bo'lmaydi
  assert.equal(phoneDigits('+7 916 123 45 67', ''), '');
  assert.equal(phoneDigits('+998 +7 916 123 45 67', ''), ''); // niqobli maydonga qo'yilgan boshqa davlat raqami
  assert.equal(phoneDigits('998123456'), '998123456'); // 99 — operator kodi
  assert.deepEqual(['', '9', '90', '9012', '901234567'].map(phoneMask), ['+998 ', '+998 9', '+998 90', '+998 90 12', '+998 90 123 45 67']);
});

test('narx va kursor', () => {
  assert.deepEqual(['120 000', '120,000.50', '0120', '120.000', 'abc', '1'.repeat(20)].map(priceDigits), ['120000', '120000', '120', '120000', '', '1'.repeat(13)]);
  assert.equal(caretAt('1 234 567', 0), 9);
  assert.equal(caretAt('1 234 567', 3), 5); // bo'shliqdan oldin
  assert.equal(caretAt('+998 90 123 45 67', 4), 11);
});

test('forma → API: turga tegishli bo\'lmagan maydonlar tozalanadi', () => {
  const me = { phone: '+998901234567', role: 'user' };
  const f = { ...blank(me), regionId: '1', price: '85000', area: '64,5', rooms: '3', floor: '4', floors: '9', condition: 'euro', mortgage: true, title: ' Uy sotiladi ', amenities: ['gas', 'elevator'] as const };
  const input = toInput({ ...f, amenities: [...f.amenities] }, ['/uploads/a.webp']);
  assert.deepEqual([input.area, input.rooms, input.floor, input.regionId, input.districtId, input.title, input.contactPhone, input.mortgage], [64.5, 3, 4, 1, null, 'Uy sotiladi', '+998901234567', true]);
  const land = toInput({ ...f, amenities: [...f.amenities], type: 'land', deal: 'rent', contactPhone: '' }, []);
  assert.deepEqual([land.rooms, land.floor, land.floors, land.condition, land.mortgage, land.contactPhone], [null, null, null, null, false, null]);
  assert.deepEqual(land.amenities, ['gas']);
  const house = toInput({ ...f, amenities: [], type: 'house' }, []);
  assert.deepEqual([house.rooms, house.floor, house.floors], [3, null, 9]);
});

test('tahrir: tegilmagan e\'lon aynan o\'zi bo\'lib qaytadi (aks holda qayta tekshiruvga ketadi)', () => {
  const l = { deal: 'sale', type: 'apartment', title: 'Uy', description: '', price: 5, currency: 'usd', area: 64.5, rooms: 2, floor: -1, floors: 9, condition: null, amenities: ['gas', 'furniture'], mortgage: false, byOwner: true, regionId: 1, districtId: null, address: null, lat: 41.3, lng: 69.2, photos: ['/uploads/a.webp'] };
  const back = toInput(fromListing(l as never), l.photos);
  assert.equal(back.contactPhone, undefined);
  assert.deepEqual(JSON.parse(JSON.stringify(back)), l);
});

test('surat tartibi va qiziqqanlar', () => {
  assert.deepEqual(move(['a', 'b', 'c'], 2, 0), ['c', 'a', 'b']);
  assert.deepEqual(move(['a', 'b'], 0, 2), ['a', 'b']);
  const row = (l: number, p: number, kind: 'phone' | 'message') => ({ listing: { id: l, title: '', photo: null }, person: { id: p, name: '', avatar: null }, kind, at: '' });
  const g = groupInterested([row(1, 7, 'message'), row(2, 7, 'phone'), row(1, 7, 'phone'), row(1, 8, 'phone')]);
  assert.deepEqual(g.map((x) => [x.listing.id, x.people.map((p) => [p.id, p.kinds])]), [[1, [[7, ['message', 'phone']], [8, ['phone']]]], [2, [[7, ['phone']]]]]);
});

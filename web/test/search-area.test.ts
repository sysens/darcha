import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { ListingQuery } from '../../shared/types.ts';
import { activeFilters, change, homesPath, parseHomes, ruIn, searchPath } from '../src/components/search/logic.ts';
import { parseQuery } from '../src/lib/search.ts';

test("filtr o'zgarganda bog'liq shartlar tozalanadi", () => {
  const q: ListingQuery = { deal: 'sale', region: 1, district: 102, bbox: [69, 41, 70, 42], priceTo: 80_000, rooms: [2], page: 3 };
  const after = (patch: ListingQuery) => parseQuery(Object.fromEntries(new URLSearchParams(searchPath(change(q, patch)).slice('/search?'.length))));
  assert.deepEqual(after({ region: 2 }), { deal: 'sale', region: 2, priceTo: 80_000, rooms: [2] });
  assert.deepEqual(after({ deal: 'rent' }), { deal: 'rent', region: 1, district: 102, bbox: q.bbox, rooms: [2] });
  assert.deepEqual(after({ type: 'land' }), { deal: 'sale', type: 'land', region: 1, district: 102, bbox: q.bbox, priceTo: 80_000 });
  // Panel hamma tanlovni birga yuboradi: yangi bitim bilan birga yozilgan narx saqlanishi kerak.
  assert.deepEqual(after({ ...change(q, { deal: 'rent' }), priceTo: 500 }), { deal: 'rent', region: 1, district: 102, bbox: q.bbox, priceTo: 500, rooms: [2] });
});
test('manzil tartibga keltiriladi', () => {
  assert.equal(searchPath({}), '/search');
  assert.equal(searchPath({ sort: 'new', page: 1, currency: 'uzs' }, 'map'), '/search?view=map');
  assert.equal(searchPath({ priceFrom: 90, priceTo: 30, areaFrom: 70, areaTo: 40 }), '/search?priceFrom=30&priceTo=90&areaFrom=40&areaTo=70');
});
test('chiplar: har filtrga bitta, olib tashlansa faqat shunisi ketadi', () => {
  const q = { deal: 'sale', priceFrom: 1, priceTo: 2, areaTo: 50, sort: 'cheap', page: 2 } as const;
  const on = activeFilters(q);
  assert.deepEqual(on.map((f) => f.key), ['deal', 'price', 'area']);
  assert.equal(searchPath(change(q, on[1]!.patch)), '/search?deal=sale&areaTo=50&sort=cheap');
  assert.deepEqual(activeFilters({}), []);
});
test('/homes manzili: bitta sahifaga bitta manzil, qolgani 404', () => {
  const geo = [{ slug: 'toshkent-shahri', districts: [{ slug: 'chilonzor' }] }, { slug: 'andijon', districts: [{ slug: 'asaka' }] }];
  const all = parseHomes(['toshkent-shahri', 'chilonzor', 'ijara', 'kvartira'], geo)!;
  assert.equal(homesPath(all), '/homes/toshkent-shahri/chilonzor/ijara/kvartira');
  assert.deepEqual([all.deal, all.type], ['rent', 'apartment']);
  assert.equal(homesPath(parseHomes([], geo)!), '/homes');
  assert.equal(homesPath(parseHomes(['sotuv'], geo)!), '/homes/sotuv');
  for (const bad of [['yoq'], ['chilonzor'], ['andijon', 'chilonzor'], ['kvartira', 'ijara'], ['andijon', 'ijara', 'ijara'], ['']]) assert.equal(parseHomes(bad, geo), null, bad.join('/'));
});
test('ruscha joy nomi kelishikda', () => {
  assert.deepEqual(['Чиланзарский район', 'Город Ташкент', 'Ташкентская область', 'Республика Каракалпакстан'].map(ruIn), ['Чиланзарском районе', 'городе Ташкент', 'Ташкентской области', 'Республике Каракалпакстан']);
});

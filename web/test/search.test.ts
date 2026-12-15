import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseQuery, toQuery } from '../src/lib/search.ts';

test('URL va filtr bir-biriga aylanadi', () => {
  const s = 'deal=sale&region=1&rooms=1,2&priceTo=80000&currency=usd&owner=1&bbox=69.1,41.2,69.4,41.4';
  assert.equal(toQuery(parseQuery(Object.fromEntries(new URLSearchParams(s)))), s);
});
test('buzilgan qiymatlar tashlab yuboriladi', () => {
  assert.deepEqual(parseQuery({ deal: 'gift', rooms: '9,x', priceFrom: '-5', page: 'abc', bbox: '1,2', q: '  ' }), {});
});

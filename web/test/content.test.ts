import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseCalc, schedule } from '../src/components/content/calc.ts';
import { blocks, inline } from '../src/components/content/md.ts';
import { monthlyPayment } from '../src/lib/mortgage.ts';

test('markdown: xavfli havola va HTML matn bo\'lib qoladi', () => {
  for (const url of ['javascript:alert(1)', 'JaVaScRiPt:alert`1`', 'data:text/html,x', '//yomon.uz', '/\\yomon.uz', 'vbscript:x']) {
    const nodes = inline(`[bos](${url})`);
    assert.ok(nodes.every((n) => typeof n === 'string'), url);
  }
  assert.deepEqual(blocks('<script>alert(1)</script>'), [{ t: 'p', text: '<script>alert(1)</script>' }]);
  assert.deepEqual(inline('<img src=x onerror=alert(1)>'), ['<img src=x onerror=alert(1)>']);
  assert.deepEqual(inline('[a](/search) va [b](https://x.uz/y)'), [{ t: 'a', href: '/search', c: ['a'] }, ' va ', { t: 'a', href: 'https://x.uz/y', c: ['b'] }]);
});

test('markdown: sarlavha, ro\'yxat, urg\'u', () => {
  assert.deepEqual(blocks('# Bir\n\nMatn\ndavomi\n\n1. a\n\n2. b\n   davomi\n- c\n### Uch'), [
    { t: 'h2', text: 'Bir' }, { t: 'p', text: 'Matn davomi' }, { t: 'ol', items: ['a', 'b davomi'] }, { t: 'ul', items: ['c'] }, { t: 'h3', text: 'Uch' },
  ]);
  assert.deepEqual(inline('**juda *muhim***'), [{ t: 'strong', c: ['juda ', { t: 'em', c: ['muhim'] }] }]);
  assert.deepEqual(inline('a_b_c va 2 * 3 * 4'), ['a_b_c va 2 * 3 * 4']);
});

test('ipoteka: yillar yig\'indisi kreditga va jami to\'lovga teng', () => {
  for (const rate of [0, 18, 27.5]) {
    const rows = schedule(560_000_000, rate, 15), sum = (k: 'interest' | 'principal') => rows.reduce((n, r) => n + r[k], 0);
    assert.equal(rows.length, 15);
    assert.ok(Math.abs(sum('principal') - 560_000_000) < 1, 'asosiy qarz');
    assert.ok(Math.abs(sum('interest') + 560_000_000 - monthlyPayment(560_000_000, rate, 180) * 180) < 1, 'jami');
    assert.ok(rows.at(-1)!.left < 1);
  }
});
test('ipoteka: URL qiymatlari, buzilgani standartga qaytadi', () => {
  assert.deepEqual(parseCalc({ price: '900000000', down: '20', years: '10', rate: '17,5' }), { price: 900_000_000, down: 20, years: 10, rate: 17.5 });
  assert.deepEqual(parseCalc({ price: '80000', down: '100', years: 'x', rate: ['1', '2'] }), { price: 800_000_000, down: 30, years: 15, rate: 18 });
});

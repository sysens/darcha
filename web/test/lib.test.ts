import assert from 'node:assert/strict';
import { test } from 'node:test';
import { placeWindows } from '../src/lib/facade.ts';
import { monthlyPayment } from '../src/lib/mortgage.ts';
import { lines } from '../src/lib/text.ts';

test("bir qatorga yopishgan tavsif belgilar bo'yicha satrlarga bo'linadi", () => {
  assert.equal(lines('Kvartira 🏠 Wi-Fi bor 🔥🔥 Arzon ✅Telegram • +998901112233'), 'Kvartira\n🏠 Wi-Fi bor\n🔥🔥 Arzon\n✅Telegram\n• +998901112233');
  for (const asis of ["2 xona, ta'mirlangan. Lift bor.", "Zo'r uy 🔥 arzon", "Bir 🏠 ikki\n✅ uch • to'rt 📞 besh", '']) assert.equal(lines(asis), asis);
});

test('annuitet: 400 mln, 18%, 20 yil', () => {
  assert.equal(Math.round(monthlyPayment(400_000_000, 18, 240) / 10_000), 617);
  assert.equal(monthlyPayment(1200, 0, 12), 100);
  assert.equal(monthlyPayment(0, 18, 240), 0);
});

test("fasad: har bir e'lon o'z qavatida, hech biri takrorlanmaydi", () => {
  const items = Array.from({ length: 40 }, (_, i) => ({ id: i + 1, floor: i % 3 === 0 ? null : (i % 14) + 1 }));
  for (const cols of [7, 12]) { // 5-qadam bilan sirg'alish hamma ustunga yetishi uchun cols 5 ga karrali bo'lmasin
    const cells = placeWindows(items, 9, cols);
    assert.equal(cells.length, 9 * cols);
    const lit = cells.filter((c) => c.item);
    assert.equal(new Set(lit.map((c) => c.item!.id)).size, lit.length);
    for (const c of lit) assert.equal(c.floor, Math.min(Math.max(c.item!.floor ?? 1, 1), 9));
  }
  assert.equal(placeWindows(Array.from({ length: 30 }, (_, i) => ({ id: i, floor: 2 })), 9, 12).filter((c) => c.item).length, 12);
});

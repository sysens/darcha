import assert from 'node:assert/strict';
import { test } from 'node:test';
import { guessLocale, link, niceMax, slugify } from '../src/components/admin/logic.ts';

test('slug: API regexiga mos, apostrof tushib qoladi', () => {
  assert.equal(slugify("Yangi uy: nimaga e'tibor berish kerak?"), 'yangi-uy-nimaga-etibor-berish-kerak');
  assert.equal(slugify('O‘zbekistonda oʻrtacha narx — 2026'), 'ozbekistonda-ortacha-narx-2026');
  assert.equal(slugify('«Квартира»'), '');
  for (const s of ['-- a --', 'uzun so\'z '.repeat(30), `${'a'.repeat(79)} b`]) assert.match(slugify(s), /^[a-z0-9]+(-[a-z0-9]+)*$/);
});

test('sotuvchi tili yozuvidan taxmin qilinadi', () => {
  assert.equal(guessLocale('Сдаётся квартира, Yunusobod'), 'ru');
  assert.equal(guessLocale('Ҳовли сотилади, қулай жой'), 'uz');
  assert.equal(guessLocale('Chilonzorda 2 xonali, ремонт'), 'uz');
  assert.equal(guessLocale(''), 'uz');
});

test("grafik o'qi ma'lumotni sig'diradi va yarmi butun", () => {
  for (const n of [-Infinity, 0, 1, 3, 5, 7, 61, 999, 1001]) { const m = niceMax(n); assert.ok(m >= n && Number.isInteger(m / 2), `${n} → ${m}`); }
  assert.deepEqual([11, 23, 41].map(niceMax), [20, 30, 50]);
});

test("havola: bo'sh filtrlar yo'q, telefondagi + saqlanadi", () => {
  assert.equal(link('/admin/users', { q: '+998901234567', role: undefined, page: 2 }), '/admin/users?q=%2B998901234567&page=2');
  assert.equal(link('/admin/users', { q: '' }), '/admin/users');
});

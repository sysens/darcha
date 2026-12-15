import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Conversation, Message } from '@shared';
import { bump, type Chat, deviceOf, merge, needed, promoOf, receive } from '../src/components/account/logic.ts';

const msg = (id: number, over: Partial<Message> = {}): Message => ({ id, conversationId: 1, body: `m${id}`, mine: false, createdAt: '2026-12-15T10:00:00Z', readAt: null, ...over });
const ids = (c: Chat) => c.messages.map((m) => m.id);

test("xabarlar id bo'yicha birlashadi, yangisi ustun", () => {
  const out = merge([msg(2), msg(5)], [msg(1), msg(5, { readAt: 'x' })]);
  assert.deepEqual(out.map((m) => m.id), [1, 2, 5]);
  assert.equal(out[2]!.readAt, 'x');
});

test("o'z xabarim SSE va POST orqali kelsa ham bitta turadi", () => {
  const mine = msg(9, { mine: true, body: 'ok' });
  const start: Chat = { messages: [msg(8)], pending: [{ key: 1, body: 'ok', failed: false }, { key: 2, body: 'ok', failed: false }] };
  // Avval SSE: bitta kutilayotgan nusxa ketadi; takror kelsa, ikkinchisiga tegilmaydi.
  const a = receive(start, mine), b = receive(a, mine);
  assert.deepEqual(ids(b), [8, 9]);
  assert.deepEqual(b.pending.map((p) => p.key), [2]);
  // Avval POST (xabar ro'yxatda, pending kaliti bilan olingan), keyin SSE: ikkinchi "ok" joyida qoladi.
  const c = receive({ messages: merge(start.messages, [mine]), pending: start.pending.slice(1) }, mine);
  assert.deepEqual(ids(c), [8, 9]);
  assert.deepEqual(c.pending.map((p) => p.key), [2]);
});

test("o'qildi belgisi o'zimning oldingi xabarlarimga ham qo'yiladi", () => {
  const start: Chat = { messages: [msg(1, { mine: true }), msg(2), msg(3, { mine: true }), msg(4, { mine: true })], pending: [{ key: 1, body: 'm3', failed: false }] };
  const out = receive(start, msg(3, { mine: true, readAt: 'x' }));
  assert.deepEqual(out.messages.map((m) => m.readAt), ['x', null, 'x', null]);
  assert.equal(out.pending.length, 1);
});

test('begona xabar kutilayotganlarga tegmaydi', () => {
  assert.equal(receive({ messages: [], pending: [{ key: 1, body: 'ok', failed: true }] }, msg(3, { body: 'ok' })).pending.length, 1);
});

test('suhbat tepaga chiqadi', () => {
  const conv = (id: number): Conversation => ({ id, peer: { id, name: 'A', avatar: null, verified: false }, listing: null, lastMessage: null, unread: 0 });
  const list = [conv(1), conv(2)];
  const out = bump(list, msg(7, { conversationId: 2 }));
  assert.deepEqual(out.map((c) => [c.id, c.unread]), [[2, 1], [1, 0]]);
  assert.equal(bump(list, msg(8, { mine: true }))[0]!.unread, 0);
  assert.equal(bump(list, msg(8, { conversationId: 99 })), list);
});

test('qurilma nomi', () => {
  const chrome = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36';
  assert.deepEqual(deviceOf(chrome), { browser: 'Chrome', os: 'Windows' });
  assert.deepEqual(deviceOf(`${chrome} Edg/140.0`), { browser: 'Edge', os: 'Windows' });
  assert.deepEqual(deviceOf('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1'), { browser: 'Safari', os: 'iPhone' });
  assert.deepEqual(deviceOf('Mozilla/5.0 (Linux; Android 15; SM-S921B) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/28.0 Chrome/130.0.0.0 Mobile Safari/537.36'), { browser: 'Samsung Internet', os: 'Android' });
  assert.deepEqual(deviceOf(null), { browser: undefined, os: undefined });
});

test("?need= va daftar izohi", () => {
  assert.deepEqual(['49000', '10', '99999999999', '-5', 'abc', undefined].map(needed), [49000, 1000, 50_000_000, undefined, undefined, undefined]);
  assert.deepEqual(promoOf('vip #12'), { promo: 'vip', id: '12' });
  assert.equal(promoOf('pro'), null);
});

import type { Conversation, Message } from '@shared';

/** Yozilgan, lekin server hali tasdiqlamagan xabar. */
export interface Pending { key: number; body: string; failed: boolean }
export interface Chat { messages: Message[]; pending: Pending[] }

/** Ikki ro'yxatni id bo'yicha birlashtiradi. Bir xil id bo'lsa, `fresh` dagisi qoladi. */
export const merge = (list: Message[], fresh: Message[]) =>
  [...new Map([...list, ...fresh].map((m) => [m.id, m])).values()].sort((a, b) => a.id - b.id);

/**
 * Jonli oqimdan kelgan xabar. O'zimiz yozgani POST javobidan oldin ham, keyin ham kelishi mumkin: birinchi marta ko'rilsa,
 * o'sha matnli kutilayotgan nusxa olib tashlanadi (javob yo'lda yo'qolsa ham ekranda ikkita turmaydi).
 * O'z xabarimiz `readAt` bilan kelsa, suhbatdosh uni va undan oldingilarini o'qigan.
 */
export function receive(c: Chat, m: Message): Chat {
  const seen = c.messages.some((x) => x.id === m.id);
  const own = m.mine && !seen ? c.pending.findIndex((p) => p.body === m.body) : -1;
  const messages = merge(c.messages, [m]).map((x) => (m.mine && m.readAt && x.mine && !x.readAt && x.id < m.id ? { ...x, readAt: m.readAt } : x));
  return { messages, pending: c.pending.filter((_, i) => i !== own) };
}

/** Suhbatlar ro'yxati: yangi xabar kelgan suhbat tepaga chiqadi. */
export function bump(list: Conversation[], m: Message): Conversation[] {
  const c = list.find((x) => x.id === m.conversationId);
  if (!c) return list;
  return [{ ...c, lastMessage: { body: m.body, createdAt: m.createdAt, mine: m.mine }, unread: c.unread + (m.mine ? 0 : 1) }, ...list.filter((x) => x !== c)];
}

// Tartib muhim: Edge, Opera va boshqalar o'zini Chrome deb ham, Safari deb ham ataydi.
const BROWSERS: [RegExp, string][] = [[/Edg(A|iOS)?\//, 'Edge'], [/OPR\/|OPiOS\//, 'Opera'], [/YaBrowser\//, 'Yandex Browser'], [/SamsungBrowser\//, 'Samsung Internet'], [/Firefox\/|FxiOS\//, 'Firefox'], [/Chrome\/|CriOS\//, 'Chrome'], [/Safari\//, 'Safari']];
const SYSTEMS: [RegExp, string][] = [[/iPhone/, 'iPhone'], [/iPad/, 'iPad'], [/Android/, 'Android'], [/Windows/, 'Windows'], [/Mac OS X|Macintosh/, 'macOS'], [/CrOS/, 'ChromeOS'], [/Linux/, 'Linux']];
/** User-Agent satridan odam o'qiydigan nom: { browser: 'Chrome', os: 'Windows' }. */
export function deviceOf(ua: string | null) {
  const find = (list: [RegExp, string][]) => list.find(([re]) => re.test(ua ?? ''))?.[1];
  return { browser: find(BROWSERS), os: find(SYSTEMS) };
}

export const TOP_UP = { min: 1000, max: 50_000_000 } as const;
/** ?need= qiymati to'lov chegaralariga keltiriladi. Buzuq qiymat → undefined. */
export function needed(v: unknown) {
  const n = Math.ceil(Number(v));
  return typeof v === 'string' && n > 0 ? Math.min(Math.max(n, TOP_UP.min), TOP_UP.max) : undefined;
}

/** Daftardagi izoh: "vip #12" → { promo: 'vip', id: '12' }. */
export function promoOf(note: string | null) {
  const m = /^(vip|top|bump) #(\d+)$/.exec(note ?? '');
  return m && { promo: m[1] as 'vip' | 'top' | 'bump', id: m[2]! };
}

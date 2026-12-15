/** `?next=` faqat shu saytdagi yo'l bo'lishi mumkin. "//yomon.uz", "/\yomon.uz", "/.//yomon.uz" va to'liq manzillar rad etiladi. */
export function nextPath(raw: string | string[] | undefined, fallback = '/account'): string {
  if (typeof raw !== 'string' || !raw.startsWith('/')) return fallback;
  try {
    const u = new URL(raw, 'http://self'), path = u.pathname + u.search + u.hash; // brauzer bilan bir xil qoida: tab, \ va nuqtalar shu yerda ochiladi
    return u.origin === 'http://self' && !path.startsWith('//') ? path : fallback;
  } catch { return fallback; }
}

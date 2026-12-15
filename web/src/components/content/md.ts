/** Markdown'ning xavfsiz qismi: matn → oddiy daraxt. HTML tanilmaydi, shuning uchun oddiy matn bo'lib qoladi. */
export type Inline = string | { t: 'strong'; c: Inline[] } | { t: 'em'; c: Inline[] } | { t: 'a'; href: string; c: Inline[] };
export type Block = { t: 'h2' | 'h3' | 'p'; text: string } | { t: 'ul' | 'ol'; items: string[] };

// Faqat http(s) yoki o'zimizning sahifa: javascript:, data:, //boshqa-sayt va /\boshqa-sayt o'tmaydi.
export const safeHref = (url: string) => /^(https?:\/\/|\/(?![/\\]))/i.test(url);

const INLINE = /\[([^\]\n]+)\]\(([^()\s]+)\)|\*\*(?=\S)(.+?)\*\*(?!\*)|\*(?=[^\s*])([^*]+)\*|(?<![\p{L}\p{N}_])_(?=\S)([^_]+)_(?![\p{L}\p{N}_])/gu;

export function inline(text: string): Inline[] {
  const out: Inline[] = [];
  let at = 0;
  for (const m of text.matchAll(INLINE)) {
    const [all, label, url, strong, star, under] = m;
    if (url && !safeHref(url)) continue; // havola ochilmaydi, yozilganicha matn bo'lib qoladi
    if (m.index > at) out.push(text.slice(at, m.index));
    out.push(url ? { t: 'a', href: url, c: inline(label!) } : strong ? { t: 'strong', c: inline(strong) } : { t: 'em', c: inline((star ?? under)!) });
    at = m.index + all.length;
  }
  if (at < text.length) out.push(text.slice(at));
  return out;
}

export function blocks(source: string): Block[] {
  const out: Block[] = [];
  let gap = true;
  for (const raw of source.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) { gap = true; continue; }
    const h = /^(#{1,6})\s+(.+)$/.exec(line), li = /^(?:[-*+]|(\d+)[.)])\s+(.+)$/.exec(line), last = out.at(-1);
    if (h) out.push({ t: h[1]!.length < 3 ? 'h2' : 'h3', text: h[2]! }); // h1 — sahifa sarlavhasiniki
    else if (li) {
      const t = li[1] ? 'ol' : 'ul';
      if (last && 'items' in last && last.t === t) last.items.push(li[2]!);
      else out.push({ t, items: [li[2]!] });
    } else if (!gap && last && 'items' in last) last.items.push(`${last.items.pop()} ${line}`);
    else if (!gap && last?.t === 'p') last.text += ` ${line}`;
    else out.push({ t: 'p', text: line });
    gap = false;
  }
  return out;
}

import type { Article, Locale } from '@shared';

export type AdminArticle = Article & { published: boolean };
export type Query = Record<string, string | number | undefined>;

/** Manzil + filtrlar. Bo'sh qiymatlar tashlab yuboriladi. */
export function link(path: string, q: Query) {
  const s = new URLSearchParams(Object.entries(q).filter(([, v]) => v).map(([k, v]) => [k, String(v)])).toString();
  return s ? `${path}?${s}` : path;
}

/** API sotuvchining tilini bermaydi, shuning uchun yozuvidan taxmin qilamiz: kirill — ruscha, ў қ ғ ҳ bo'lsa yoki lotin — o'zbekcha. */
export function guessLocale(text: string): Locale {
  const cyrillic = text.match(/[а-яё]/gi)?.length ?? 0, latin = text.match(/[a-z]/gi)?.length ?? 0;
  return cyrillic > latin && !/[ўқғҳ]/i.test(text) ? 'ru' : 'uz';
}

/** "Yangi uy: nimaga e'tibor berish kerak?" → "yangi-uy-nimaga-etibor-berish-kerak" */
export const slugify = (s: string) => s.toLowerCase().replace(/['`‘’ʻʼ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-/, '').slice(0, 80).replace(/-$/, '');

/** Grafik o'qining tepasi: yarmi ham butun bo'ladigan yumaloq son (2, 4, 6, 8, 10, 20, 30, 40, 50…). */
export function niceMax(n: number) {
  for (let p = 1; ; p *= 10) for (const m of [2, 3, 4, 5, 6, 8, 10]) if (m * p >= n && (m * p) % 2 === 0) return m * p;
}

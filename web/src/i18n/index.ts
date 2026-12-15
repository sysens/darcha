import { LOCALES, type Locale } from '@shared';

export { LOCALES, type Locale };
export const isLocale = (v: string): v is Locale => (LOCALES as readonly string[]).includes(v);

/**
 * Har bir bo'lim o'z lug'atini `i18n/<bo'lim>.ts` da saqlaydi: `export const home = dict({ uz: {...}, ru: {...}, en: {...} })`.
 * Uch tilda bir xil kalitlar bo'lishi tip darajasida tekshiriladi. Ishlatish: `const t = home[locale]`.
 * shortcut: klient komponentlariga uch til ham yuklanadi (bir necha KB); lug'atlar kattalashsa, bittasini props orqali bering.
 */
type Same<T> = { [K in keyof T]: T[K] extends string ? string : T[K] extends (...a: infer A) => string ? (...a: A) => string : T[K] extends object ? Same<T[K]> : T[K] };
export const dict = <T extends object>(d: { uz: T; ru: Same<NoInfer<T>>; en: Same<NoInfer<T>> }) => d as Record<Locale, Same<T>>;

/** Ichki manzilga til prefiksini qo'shadi. */
export const href = (locale: Locale, path: string) => (locale === 'uz' ? path : `/${locale}${path === '/' ? '' : path}`);

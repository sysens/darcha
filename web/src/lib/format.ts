import type { Currency, Deal, Locale } from '@shared';
import { common } from '@/i18n/common';

// Intl'ning o'zbekcha ma'lumoti brauzer va Node'da farq qiladi (hydration xatosi), shuning uchun sana va son o'zimizda.
const NB = '\u00a0';
export const num = (n: number) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, NB);

export function price(amount: number, currency: Currency, locale: Locale, deal?: Deal) {
  const t = common[locale];
  const base = currency === 'usd' ? `$${num(amount)}` : `${num(amount)}${NB}${t.sum}`;
  return deal === 'rent' ? `${base} ${t.perMonth}` : deal === 'daily' ? `${base} ${t.perDay}` : base;
}

/** Xarita va fasad uchun qisqa: $80k, 1,2 mlrd, 450 mln. */
export function priceShort(amount: number, currency: Currency, locale: Locale) {
  const f = (v: number) => String(Math.round(v * 10) / 10).replace('.', locale === 'en' ? '.' : ',');
  if (currency === 'usd') return amount >= 1e6 ? `$${f(amount / 1e6)}M` : amount >= 1e4 ? `$${f(amount / 1e3)}k` : `$${num(amount)}`;
  const [mlrd, mln, ming] = { uz: ['mlrd', 'mln', 'ming'], ru: ['млрд', 'млн', 'тыс.'], en: ['bn', 'm', 'k'] }[locale] as [string, string, string];
  return amount >= 1e9 ? `${f(amount / 1e9)}${NB}${mlrd}` : amount >= 1e6 ? `${f(amount / 1e6)}${NB}${mln}` : `${f(amount / 1e3)}${NB}${ming}`;
}

const MONTHS: Record<Locale, string[]> = {
  uz: ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'],
  ru: ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'],
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
};
/** Toshkent vaqti (UTC+5, yozgi vaqt yo'q). */
const local = (iso: string) => new Date(new Date(iso).getTime() + 5 * 3_600_000);
export const dayKey = (iso: string) => local(iso).toISOString().slice(0, 10);
export const time = (iso: string) => local(iso).toISOString().slice(11, 16);
export function date(iso: string, locale: Locale, now = Date.now()) {
  const d = local(iso), m = MONTHS[locale][d.getUTCMonth()], day = d.getUTCDate();
  const year = d.getUTCFullYear() === local(new Date(now).toISOString()).getUTCFullYear() ? '' : ` ${d.getUTCFullYear()}`;
  return locale === 'uz' ? `${day}-${m}${year && `,${year}`}` : `${day} ${m}${year}`;
}
/** "bugun 14:05", "kecha", "12-dekabr" */
export function when(iso: string, locale: Locale, now = Date.now()) {
  const today = dayKey(new Date(now).toISOString()), yesterday = dayKey(new Date(now - 86_400_000).toISOString()), k = dayKey(iso);
  const w = { uz: ['bugun', 'kecha'], ru: ['сегодня', 'вчера'], en: ['today', 'yesterday'] }[locale] as [string, string];
  return k === today ? `${w[0]} ${time(iso)}` : k === yesterday ? w[1] : date(iso, locale, now);
}
export const phone = (p: string) => p.replace(/^\+998(\d{2})(\d{3})(\d{2})(\d{2})$/, `+998${NB}$1${NB}$2${NB}$3${NB}$4`);

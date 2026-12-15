import { monthlyPayment } from '../../lib/mortgage.ts';

export interface Calc { price: number; down: number; years: number; rate: number }
/** Yozish mumkin bo'lgan chegaralar va standart qiymat. */
export const LIMITS = { price: [1_000_000, 100_000_000_000, 800_000_000], down: [0, 90, 30], years: [2, 30, 15], rate: [0, 60, 18] } as const;

/** ?price=&down=&years=&rate= — buzilgan yoki chegaradan chiqqan qiymat o'rniga standart qiymat olinadi. */
export function parseCalc(p: Record<string, string | string[] | undefined>): Calc {
  const g = (k: keyof Calc, whole: boolean) => {
    const raw = p[k], v = typeof raw === 'string' && raw ? Number(raw.replace(',', '.')) : NaN, [min, max, std] = LIMITS[k];
    return v >= min && v <= max ? (whole ? Math.round(v) : v) : std;
  };
  return { price: g('price', true), down: g('down', true), years: g('years', true), rate: g('rate', false) };
}

export interface YearRow { year: number; interest: number; principal: number; left: number }
/** Har yili to'langan foiz, asosiy qarz va yil oxiridagi qoldiq. */
export function schedule(loan: number, rate: number, years: number): YearRow[] {
  const pay = monthlyPayment(loan, rate, years * 12);
  let left = loan;
  return Array.from({ length: years }, (_, i) => {
    const start = left;
    let interest = 0;
    for (let m = 0; m < 12; m++) { const x = (left * rate) / 1200; interest += x; left -= pay - x; }
    return { year: i + 1, interest, principal: start - left, left: Math.max(0, left) };
  });
}

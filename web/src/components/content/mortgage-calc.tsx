'use client';
import { useState } from 'react';
import type { Locale } from '@/i18n';
import { common } from '@/i18n/common';
import { mortgage } from '@/i18n/content';
import { home } from '@/i18n/home';
import { num, price } from '@/lib/format';
import { monthlyPayment } from '@/lib/mortgage';
import { useLocale } from '../link';
import { Input } from '../ui/field';
import { type Calc, LIMITS, schedule } from './calc';
import { Fold } from './fold';
import { LeadForm } from './lead-form';

const decimal = (n: number | string, locale: Locale) => String(n).replace('.', locale === 'en' ? '.' : ',');

/** Aniq yozish uchun maydon va tez surish uchun slayder — ikkalasi bitta qiymat. */
function Amount({ label, suffix, hint, value, limits: [min, max], slider: [from, to, step], onChange }: {
  label: string; suffix: string; hint?: string; value: number; limits: readonly [number, number, number]; slider: [number, number, number]; onChange: (n: number) => void;
}) {
  const locale = useLocale();
  const [draft, setDraft] = useState<string | null>(null); // yozib turganda formatlanmaydi, kursor sakramaydi
  const read = (s: string) => Number(step < 1 ? s.replace(',', '.').replace(/[^\d.]/g, '') : s.replace(/\D/g, ''));
  const show = step < 1 ? decimal(value, locale) : num(value);
  return (
    <div className="grid gap-1">
      <Input label={label} suffix={suffix} hint={hint} inputMode={step < 1 ? 'decimal' : 'numeric'} autoComplete="off" value={draft ?? show}
        onChange={(e) => { setDraft(e.target.value); const n = read(e.target.value); if (e.target.value && n >= min && n <= max) onChange(n); }}
        onBlur={() => { const n = draft ? read(draft) : NaN; if (n >= 0) onChange(Math.min(max, Math.max(min, n))); setDraft(null); }} />
      <input type="range" aria-label={label} aria-valuetext={`${show} ${suffix}`} min={from} max={to} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="h-11 w-full accent-(--anor)" />
    </div>
  );
}

export function MortgageCalc({ initial }: { initial: Calc }) {
  const locale = useLocale(), t = mortgage[locale], c = home[locale].calc;
  const [v, setV] = useState(initial);
  const set = (k: keyof Calc) => (n: number) => setV((x) => ({ ...x, [k]: n }));
  const sum = (n: number) => price(n, 'uzs', locale), mln = (n: number) => decimal((n / 1e6).toFixed(1), locale);
  const loan = v.price * (1 - v.down / 100), monthly = monthlyPayment(loan, v.rate, v.years * 12), total = monthly * v.years * 12, interest = total - loan;
  const rounded = (n: number) => sum(Math.round(n / 1000) * 1000), years = c.yearsN(v.years), rate = decimal(v.rate, locale);
  return (
    <>
      <section className="grid grid-cols-1 gap-8 rounded-frame border bg-surface p-5 md:grid-cols-2 md:p-7 lg:grid-cols-[1.5fr_1fr]">
        <div className="grid content-start gap-x-6 gap-y-5 lg:grid-cols-2">
          <Amount label={c.price} suffix={common[locale].sum} value={v.price} limits={LIMITS.price} slider={[50_000_000, 5_000_000_000, 10_000_000]} onChange={set('price')} />
          <Amount label={c.down} suffix="%" hint={t.downIs(sum(v.price - loan))} value={v.down} limits={LIMITS.down} slider={[0, 90, 5]} onChange={set('down')} />
          <Amount label={c.years} suffix={years.replace(/^\d+\s*/, '')} value={v.years} limits={LIMITS.years} slider={[2, 30, 1]} onChange={set('years')} />
          <Amount label={c.rate} suffix="%" hint={t.rateHint} value={v.rate} limits={LIMITS.rate} slider={[0, 60, 0.5]} onChange={set('rate')} />
        </div>
        <div className="flex flex-col gap-5 rounded-pane bg-sunken p-5 md:p-6">
          <p aria-live="polite" className="text-ink-2">{c.monthly}<span className="mt-1 block font-display text-[clamp(1.5rem,7.5vw,1.875rem)] font-semibold text-ink wrap-anywhere xl:text-4xl">{rounded(monthly)}</span></p>
          <div aria-hidden className="flex h-3 gap-[3px] overflow-hidden rounded-pane"><span className="bg-lit-strong" style={{ flexGrow: loan }} /><span className="bg-anor" style={{ flexGrow: interest }} /></div>
          <dl className="grid gap-3">
            {[[t.principal, sum(loan), 'bg-lit-strong'], [t.interestCol, rounded(interest), 'bg-anor'], [t.total, rounded(total), '']].map(([name, value, dot]) => (
              <div key={name} className="flex flex-wrap items-baseline justify-between gap-x-4"><dt className="flex items-center gap-2 text-ink-2">{dot && <span aria-hidden className={`size-3 rounded-pane ${dot}`} />}{name}</dt><dd className="font-medium">{value}</dd></div>
            ))}
          </dl>
          <p className="text-sm text-ink-3">{t.note}</p>
        </div>
      </section>

      <Fold title={t.breakdown} className="mt-4">
        <table className="w-full max-w-3xl text-right">
          <caption className="pb-3 text-left text-sm text-ink-2">{t.caption}</caption>
          <thead><tr className="border-b text-sm text-ink-2"><th scope="col" className="py-2 text-left font-medium">{t.year}</th><th scope="col" className="py-2 pl-2 font-medium">{t.interestCol}</th><th scope="col" className="py-2 pl-2 font-medium">{t.principalCol}</th><th scope="col" className="py-2 pl-2 font-medium">{t.left}</th></tr></thead>
          <tbody>{schedule(loan, v.rate, v.years).map((y) => <tr key={y.year} className="border-b"><th scope="row" className="py-2 text-left font-medium">{y.year}</th><td className="py-2 pl-2">{mln(y.interest)}</td><td className="py-2 pl-2">{mln(y.principal)}</td><td className="py-2 pl-2">{mln(y.left)}</td></tr>)}</tbody>
        </table>
      </Fold>

      <section className="mt-16 grid gap-x-16 gap-y-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <div className="grid content-start gap-3"><h2 className="text-3xl md:text-4xl">{t.formTitle}</h2><p className="max-w-prose text-ink-2">{t.formLead}</p><p className="max-w-prose font-medium">{t.attached(sum(v.price), v.down, years, rate)}</p></div>
        <LeadForm kind="mortgage" share next={t.next} submit={t.submit} comment={t.comment} commentHint={t.commentHint} note={t.terms(years, rate)} data={() => ({ intent: 'buy', amount: v.price, currency: 'uzs', downPayment: v.down })} />
      </section>
    </>
  );
}

'use client';
import { useState } from 'react';
import { home } from '@/i18n/home';
import { num, price } from '@/lib/format';
import { monthlyPayment } from '@/lib/mortgage';
import { useLocale } from '../link';
import { ButtonLink } from '../ui/button';

function Slider({ label, value, text, min, max, step, onChange }: { label: string; value: number; text: string; min: number; max: number; step: number; onChange: (n: number) => void }) {
  return (
    <label className="grid gap-1">
      <span className="flex items-baseline justify-between gap-4"><span className="text-ink-2">{label}</span><b className="font-display text-lg font-semibold">{text}</b></span>
      <input type="range" min={min} max={max} step={step} value={value} aria-valuetext={text} onChange={(e) => onChange(Number(e.target.value))} className="h-8 w-full accent-(--anor)" />
    </label>
  );
}

export function MortgageTeaser() {
  const locale = useLocale(), t = home[locale].calc;
  const [cost, setCost] = useState(800_000_000), [down, setDown] = useState(30), [years, setYears] = useState(15), [rate, setRate] = useState(18);
  const loan = cost * (1 - down / 100);
  return (
    <section className="wrap mt-20 grid gap-x-16 gap-y-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
      <div className="grid content-start gap-3"><h2 className="text-3xl md:text-4xl">{t.title}</h2><p className="max-w-prose text-ink-2">{t.lead}</p></div>
      <div className="grid gap-8 rounded-frame border bg-surface p-5 md:grid-cols-[1.2fr_1fr] md:p-7">
        <div className="grid gap-4">
          <Slider label={t.price} value={cost} text={price(cost, 'uzs', locale)} min={200_000_000} max={3_000_000_000} step={10_000_000} onChange={setCost} />
          <Slider label={t.down} value={down} text={`${down}%`} min={15} max={80} step={5} onChange={setDown} />
          <Slider label={t.years} value={years} text={t.yearsN(years)} min={3} max={25} step={1} onChange={setYears} />
          <Slider label={t.rate} value={rate} text={`${rate}%`} min={5} max={30} step={1} onChange={setRate} />
        </div>
        <div className="flex flex-col gap-4 rounded-pane bg-sunken p-5" aria-live="polite">
          <p className="text-ink-2">{t.monthly}<span className="mt-1 block font-display text-2xl font-semibold text-ink xl:text-3xl">{price(Math.round(monthlyPayment(loan, rate, years * 12) / 1000) * 1000, 'uzs', locale)}</span></p>
          <p className="text-ink-2">{t.loan}<span className="block font-medium text-ink">{price(loan, 'uzs', locale)}</span></p>
          <p className="text-sm text-ink-3">{t.note}</p>
          <ButtonLink href={`/mortgage?price=${cost}&down=${down}&years=${years}&rate=${num(rate)}`} className="mt-auto">{t.apply}</ButtonLink>
        </div>
      </div>
    </section>
  );
}

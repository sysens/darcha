'use client';
import { Collapsible } from '@animate-ui/react/primitives/base-ui/collapsible';
import { useState } from 'react';
import type { AdminStats } from '@shared';
import { admin } from '@/i18n/admin';
import { date, num } from '@/lib/format';
import { useLocale } from '../link';
import { niceMax } from './logic';

const H = 104; // bitta panel balandligi, px
const SERIES = ['listings', 'users'] as const;

/**
 * Ikki panel, bitta o'lchov (kuniga nechta) va bitta umumiy shkala: balandliklarni solishtirsa bo'ladi.
 * Kunni tanlash — ustidagi ko'rinmas <input type=range>: sichqoncha, barmoq va klaviatura uchun bir xil ishlaydi.
 */
export function DailyChart({ daily }: { daily: AdminStats['daily'] }) {
  const locale = useLocale(), t = admin[locale].chart, n = daily.length;
  const [at, setAt] = useState(n - 1);
  const now = daily[at];
  if (!now) return null;
  const max = niceMax(Math.max(...daily.flatMap((d) => [d.listings, d.users])));
  const name = (d: { day: string }) => date(`${d.day}T00:00:00Z`, locale);
  return (
    <div>
      <div className="relative grid gap-5 rounded-pane has-focus-visible:outline-2 has-focus-visible:outline-offset-4 has-focus-visible:outline-anor-ink">
        {SERIES.map((k) => (
          <div key={k} className="grid grid-cols-[2.75rem_minmax(0,1fr)]">
            <p className="col-start-2 mb-3 flex flex-wrap items-baseline justify-between gap-x-4"><span className="font-medium">{t[k]}</span><span className="text-ink-2">{name(now)}: <b className="font-semibold text-ink">{num(now[k])}</b></span></p>
            <div aria-hidden className="-my-1.5 flex flex-col justify-between pr-2 text-right text-xs leading-3 text-ink-3">{[max, max / 2, 0].map((v) => <span key={v}>{num(v)}</span>)}</div>
            <svg width="100%" height={H} aria-hidden>
              <rect x={`${(at * 100) / n}%`} width={`${100 / n}%`} height={H} className="fill-line" />
              {[0.5, H / 2, H - 0.5].map((y) => <line key={y} x2="100%" y1={y} y2={y} className="stroke-line" />)}
              {daily.map((d, i) => {
                const h = d[k] && Math.max(2, (d[k] / max) * H);
                // Ustun pastga 4px chiqib turadi va SVG chetida kesiladi: faqat tepasi yumaloq bo'ladi.
                return h > 0 && <rect key={d.day} x={`${(i * 100 + 14) / n}%`} width={`${72 / n}%`} y={H - h} height={h + 4} rx={Math.min(4, h)} className="fill-anor" />;
              })}
            </svg>
          </div>
        ))}
        <input type="range" min={0} max={n - 1} value={at} aria-label={t.pick} aria-valuetext={t.at(name(now), num(now.listings), num(now.users))}
          onChange={(e) => setAt(Number(e.target.value))}
          onPointerMove={(e) => { const b = e.currentTarget.getBoundingClientRect(); setAt(Math.min(n - 1, Math.max(0, Math.floor(((e.clientX - b.left) / b.width) * n)))); }}
          className="absolute inset-y-0 right-0 left-11 m-0 h-full w-[calc(100%-2.75rem)] cursor-crosshair opacity-0" />
      </div>
      <p aria-hidden className="mt-2 ml-11 flex justify-between text-xs text-ink-3">{[0, Math.floor(n / 2), n - 1].map((i) => <span key={i}>{name(daily[i]!)}</span>)}</p>
      <Collapsible.Root className="mt-3">
        <Collapsible.Trigger className="inline-flex min-h-11 items-center rounded-control font-medium text-anor-ink underline decoration-line-strong underline-offset-4 hover:decoration-current">{t.table}</Collapsible.Trigger>
        <Collapsible.Panel><table className="mt-2 w-full max-w-xl text-left">
          <thead><tr className="border-b text-sm text-ink-2">{[t.day, t.listings, t.users].map((x, i) => <th key={x} scope="col" className={`py-2 font-medium ${i ? 'pl-4 text-right' : ''}`}>{x}</th>)}</tr></thead>
          <tbody>{[...daily].reverse().map((d) => <tr key={d.day} className="border-b"><th scope="row" className="py-2 font-normal">{name(d)}</th><td className="py-2 pl-4 text-right">{num(d.listings)}</td><td className="py-2 pl-4 text-right">{num(d.users)}</td></tr>)}</tbody>
        </table></Collapsible.Panel>
      </Collapsible.Root>
    </div>
  );
}

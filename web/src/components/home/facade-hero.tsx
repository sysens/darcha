'use client';
import { ChevronDown, Map as MapIcon } from 'lucide-react';
import { type CSSProperties, type ReactNode, useEffect, useMemo, useRef, useState } from 'react';
import type { Deal, Facade, FacadeWindow, ListingQuery, PropertyType } from '@shared';
import { common } from '@/i18n/common';
import { home } from '@/i18n/home';
import { api, thumb } from '@/lib/api';
import { type Cell, placeWindows } from '@/lib/facade';
import { num, price } from '@/lib/format';
import { toQuery } from '@/lib/search';
import { Link, useLocale } from '../link';
import { useGeo } from '../providers';
import { ButtonLink } from '../ui/button';

const FLOORS = 10;
const BUDGETS: Record<Deal, number[]> = { sale: [30_000, 50_000, 80_000, 120_000, 200_000, 400_000], rent: [300, 500, 800, 1_200, 2_000], daily: [30, 50, 100, 200] };

/** Gap ichidagi tanlov: ko'rinishi matn, ustida haqiqiy <select> (klaviatura va telefon uchun). */
function Word({ label, value, onChange, children, text }: { label: string; value: string; onChange: (v: string) => void; children: ReactNode; text: string }) {
  return (
    <span className="relative inline-flex max-w-full items-baseline border-b-2 border-lit-strong text-on-facade transition-colors duration-150 hover:border-on-facade has-focus-visible:outline-2 has-focus-visible:outline-offset-4 has-focus-visible:outline-lit">
      <span aria-hidden>{text}<ChevronDown size={18} strokeWidth={2.25} className="ml-1 inline text-lit" /></span>
      <select aria-label={label} value={value} onChange={(e) => onChange(e.target.value)} className="absolute inset-0 size-full cursor-pointer appearance-none text-base text-ink opacity-0">{children}</select>
    </span>
  );
}

// Deraza ortidagi hayot: parda, chiroq, gul, mushuk. Har bir uyga id bo'yicha bittasi tushadi.
const LIFE = [
  <path key="a" d="M0 0h13c0 13-4 22-13 27zM48 0H35c0 13 4 22 13 27z" opacity=".38" />,
  <g key="b" opacity=".5"><path d="M23.4 0h1.2v9h-1.2z" /><path d="M18 16c0-4 2.7-7 6-7s6 3 6 7z" /></g>,
  <g key="c" opacity=".5"><path d="M30 36v-5h9v5z" /><path d="M34.5 31c-5-3-6-8-5-12 3 2 5 5 5 9 0-5 2-9 6-10 0 6-2 10-6 13z" /></g>,
  <g key="d" opacity=".55"><path d="M9 36c0-7 2-10 5-11v-5l2.5 2h3l2.5-2v6c0 2-1 3-2 4 2 2 3 4 3 6z" /><path d="M23 35c4 0 5-3 4-7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></g>,
  <path key="e" d="M0 0h48v9c-3 3-5 3-8 0-3 3-5 3-8 0-3 3-5 3-8 0-3 3-5 3-8 0-3 3-5 3-8 0-3 3-5 3-8 0z" opacity=".3" />,
];

function Window({ cell, seen, onPeek }: { cell: Cell<FacadeWindow>; seen: FacadeWindow | null; onPeek: (w: FacadeWindow | null) => void }) {
  const locale = useLocale(), t = home[locale], w = cell.item;
  const delay = `${((cell.floor * 53 + cell.col * 97) % 11) * 55}ms`;
  const glass = 'relative block aspect-[4/3] overflow-hidden rounded-pane transition-[background-color,box-shadow] duration-500 ease-out';
  if (!w) return <span className={`${glass} bg-window-off`} style={{ transitionDelay: delay }}><Sash /></span>;
  return (
    <Link href={`/listing/${w.id}`} aria-label={t.openListing(w.title, price(w.price, w.currency, locale))} onMouseEnter={() => onPeek(w)} onFocus={() => onPeek(w)}
      className={`${glass} window-on text-facade ${w.vip ? 'bg-lit-strong' : 'bg-lit'} ${seen?.id === w.id ? 'ring-2 ring-on-facade' : ''} focus-visible:outline-on-facade`} style={{ animationDelay: delay } as CSSProperties}>
      <svg viewBox="0 0 48 36" preserveAspectRatio="xMidYMax slice" fill="currentColor" className="absolute inset-0 size-full" aria-hidden>{LIFE[w.id % LIFE.length]}</svg><Sash />
    </Link>
  );
}
const Sash = () => <span aria-hidden className="absolute inset-y-0 left-1/2 w-[2px] -translate-x-1/2 bg-facade" />;

function Building({ windows, cols }: { windows: FacadeWindow[]; cols: number }) {
  const locale = useLocale(), t = home[locale], c = common[locale];
  const cells = useMemo(() => placeWindows(windows, FLOORS, cols), [windows, cols]);
  const [peek, setPeek] = useState<FacadeWindow | null>(null);
  // Ko'rsatilayotgan uy filtrdan chiqib ketsa, birinchi yoritilganiga qaytamiz.
  const shown = windows.find((w) => w.id === peek?.id) ?? cells.find((x) => x.item?.photo)?.item ?? null;
  return (
    <div className="relative">
      <div aria-hidden className="mx-[6%] flex items-end justify-between text-facade-deep"><span className="h-5 w-16 rounded-t-pane bg-current" /><span className="mb-0 h-9 w-[3px] bg-current" /><span className="h-7 w-24 rounded-t-pane bg-current" /></div>
      <div className="rounded-t-pane bg-facade-deep p-3 pb-0 sm:p-4 sm:pb-0" role="group" aria-label={t.facade}>
        {Array.from({ length: FLOORS }, (_, i) => FLOORS - i).map((f) => (
          <div key={f} className="grid items-center gap-2 pb-1.5 sm:gap-2.5 sm:pb-2" style={{ gridTemplateColumns: `1.6rem repeat(${cols}, minmax(0, 1fr))` }}>
            <span aria-hidden className="text-right text-xs text-on-facade-2">{f === FLOORS ? `${f}+` : f}</span>
            {cells.filter((x) => x.floor === f).map((x) => <Window key={x.col} cell={x} seen={shown} onPeek={setPeek} />)}
          </div>
        ))}
        <div aria-hidden className="mt-1 flex h-12 items-end justify-center gap-[18%] md:h-24 md:justify-end md:gap-[10%] md:pr-[8%]"><Door /><Door /></div>
      </div>
      {shown && (
        <Link href={`/listing/${shown.id}`} className="absolute -bottom-8 left-5 hidden w-76 grid-cols-[6rem_1fr] items-center gap-3 rounded-frame bg-surface p-2.5 text-ink shadow-float md:grid">
          {shown.photo ? <img src={thumb(shown.photo)} alt="" className="aspect-square w-full rounded-pane object-cover" /> : <span className="aspect-square rounded-pane bg-sunken" />}
          <span className="min-w-0"><b className="block font-display text-lg font-semibold">{price(shown.price, shown.currency, locale)}</b><span className="line-clamp-2 text-sm text-ink-2">{[shown.rooms && c.rooms(shown.rooms), shown.area && `${shown.area} m²`, shown.floor && c.floorOf(shown.floor, null)].filter(Boolean).join(', ') || shown.title}</span></span>
        </Link>
      )}
    </div>
  );
}
const Door = () => <span className="flex h-11 w-12 gap-[2px] md:h-16 md:w-16"><i className="flex-1 rounded-t-pane bg-lit-strong opacity-80" /><i className="flex-1 rounded-t-pane bg-lit opacity-80" /></span>;

export function FacadeHero({ initial }: { initial: Facade }) {
  const locale = useLocale(), t = home[locale], geo = useGeo();
  const [q, setQ] = useState<ListingQuery>({ deal: 'sale' });
  const [data, setData] = useState(initial);
  const first = useRef(true);
  const set = (patch: ListingQuery) => setQ((x) => ({ ...x, ...patch }));

  useEffect(() => {
    if (first.current) { first.current = false; return; }
    const stop = new AbortController();
    api<Facade>(`/facade?${toQuery(q)}`, { signal: stop.signal }).then(setData).catch(() => {}); // uzilsa, oldingi fasad qoladi
    return () => stop.abort();
  }, [q]);

  const deal = q.deal ?? 'sale', region = geo.find((r) => r.id === q.region), to = `/search?${toQuery(q)}`;
  const roomy = !q.type || q.type === 'apartment' || q.type === 'house';
  return (
    <section className="bg-facade text-on-facade">
      <div className="wrap grid items-end gap-x-12 gap-y-10 pt-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:pt-14">
        <div className="self-center lg:pb-14">
          <h1 className="text-[clamp(2.5rem,6.2vw,5rem)] leading-[0.98] tracking-[-0.035em]">{t.h1}</h1>
          <p className="mt-5 max-w-[46ch] text-lg text-on-facade-2">{t.lead}</p>
          <p className="mt-8 flex flex-wrap items-baseline gap-x-2 gap-y-3 font-display text-[1.375rem] leading-snug sm:text-2xl">
            <Word label={t.labels.deal} text={t.verb[deal]} value={deal} onChange={(v) => set({ deal: v as Deal, priceTo: undefined })}>{(Object.keys(t.verb) as Deal[]).map((d) => <option key={d} value={d}>{t.verb[d]}</option>)}</Word>
            <span className="inline-flex items-baseline"><Word label={t.labels.type} text={t.what[q.type ?? 'any']} value={q.type ?? ''} onChange={(v) => set({ type: (v || undefined) as PropertyType | undefined, ...(v === 'land' || v === 'commercial' ? { rooms: undefined } : {}) })}>{(['any', 'apartment', 'house', 'land', 'commercial'] as const).map((x) => <option key={x} value={x === 'any' ? '' : x}>{t.what[x]}</option>)}</Word>,</span>
            {roomy && <span className="inline-flex items-baseline"><Word label={t.labels.rooms} text={q.rooms ? t.rooms.n(q.rooms[0]!) : t.rooms.any} value={String(q.rooms?.[0] ?? '')} onChange={(v) => set({ rooms: v ? [Number(v)] : undefined })}><option value="">{t.rooms.any}</option>{[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{t.rooms.n(n)}</option>)}</Word>,</span>}
            <span className="inline-flex items-baseline"><Word label={t.labels.region} text={region ? t.where.in(region.name) : t.where.any} value={String(q.region ?? '')} onChange={(v) => set({ region: v ? Number(v) : undefined })}><option value="">{t.where.any}</option>{geo.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}</Word>,</span>
            <Word label={t.labels.price} text={q.priceTo ? t.budget.upTo(`$${num(q.priceTo)}`) : t.budget.any} value={String(q.priceTo ?? '')} onChange={(v) => set({ priceTo: v ? Number(v) : undefined })}><option value="">{t.budget.any}</option>{BUDGETS[deal].map((n) => <option key={n} value={n}>{t.budget.upTo(`$${num(n)}`)}</option>)}</Word>
          </p>
          <div className="mt-8 flex min-h-13 flex-wrap items-center gap-3" aria-live="polite">
            {data.total ? <ButtonLink href={to} kind="lit" size="lg">{t.show(num(data.total))}</ButtonLink> : <p><b className="font-semibold">{t.none}.</b> <span className="text-on-facade-2">{t.noneHint}</span></p>}
            {data.total > 0 && <Link href={`${to}&view=map`} className="inline-flex h-13 items-center gap-2 rounded-control px-4 font-medium text-on-facade transition-colors duration-150 hover:bg-window-off"><MapIcon size={20} strokeWidth={1.75} />{t.onMap}</Link>}
          </div>
        </div>
        <div className="hidden sm:block"><Building windows={data.windows} cols={12} /></div>
        <div className="-mx-2 sm:hidden"><Building windows={data.windows} cols={7} /></div>
      </div>
    </section>
  );
}

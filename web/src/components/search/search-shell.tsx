'use client';
import { Popover } from '@animate-ui/react/primitives/base-ui/popover';
import { ChevronDown, LayoutGrid, List, Map as MapIcon, SlidersHorizontal, X } from 'lucide-react';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import { type MouseEvent, type ReactNode, type SyntheticEvent, useOptimistic, useRef, useState, useTransition } from 'react';
import { DEALS, type ListingQuery, PROPERTY_TYPES, type Sort } from '@shared';
import { href } from '@/i18n';
import { common } from '@/i18n/common';
import { search } from '@/i18n/search';
import { Link, useLocale } from '../link';
import { useGeo } from '../providers';
import { Button, buttonClass } from '../ui/button';
import { Skeleton } from '../ui/misc';
import { Picker, type PickerProps } from '../ui/select';
import { PlaceFields, PriceFields, RoomFields } from './fields';
import { FilterSheet } from './filter-sheet';
import { filterLabel } from './labels';
import { type ActiveFilter, activeFilters, change, type FilterKey, searchPath, type View } from './logic';
import { SaveSearch } from './save-search';

const ResultsMap = dynamic(() => import('../map/results-map').then((m) => m.ResultsMap), { ssr: false, loading: () => <Skeleton className="size-full" /> });

const icon = { size: 20, strokeWidth: 1.75, 'aria-hidden': true } as const;
const control = (on: boolean) => `flex h-11 w-full items-center gap-2 rounded-control border px-3 font-medium transition-colors duration-150 ${on ? 'border-anor-ink bg-anor-soft text-anor-ink' : 'border-line-strong bg-surface text-ink hover:bg-soft'}`;

const BarSelect = ({ label, on, className = '', ...p }: PickerProps & { label: string; on: boolean }) => <div className={`min-w-0 ${className}`}><Picker aria-label={label} className={control(on)} {...p} /></div>;

function BarPopover({ label, value, className = '', children }: { label: string; value?: string; className?: string; children: (close: () => void) => ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className={`min-w-0 ${className}`}>
      <Popover.Root open={open} onOpenChange={setOpen}>
        <Popover.Trigger aria-label={value ? `${label}: ${value}` : undefined} className={control(!!value)}><span className="truncate">{value ?? label}</span><ChevronDown size={18} strokeWidth={1.75} aria-hidden className="ml-auto shrink-0" /></Popover.Trigger>
        <Popover.Portal>
          <Popover.Positioner align="start" sideOffset={8} collisionPadding={8} className="z-40">
            <Popover.Popup aria-label={label} className="w-80 origin-(--transform-origin) rounded-frame border bg-surface p-4 text-ink shadow-float outline-none">{children(() => setOpen(false))}</Popover.Popup>
          </Popover.Positioner>
        </Popover.Portal>
      </Popover.Root>
    </div>
  );
}

function PriceForm({ q, go }: { q: ListingQuery; go: (patch: ListingQuery) => void }) {
  const [draft, setDraft] = useState<ListingQuery>({ priceFrom: q.priceFrom, priceTo: q.priceTo, currency: q.currency });
  return (
    <form className="grid gap-4" onSubmit={(e) => { e.preventDefault(); go(draft); }}>
      <PriceFields q={draft} set={(patch) => setDraft((d) => ({ ...d, ...patch }))} />
      <Button type="submit">{common[useLocale()].action.apply}</Button>
    </form>
  );
}

/** Qidiruv sahifasining boshqaruvi. Natijalar (`children`) serverda chiziladi; filtr manzilga yoziladi, shuning uchun havola ham, "orqaga" ham ishlaydi. */
export function SearchShell({ query, view, total, title, children }: { query: ListingQuery; view: View; total: number; title: string; children: ReactNode }) {
  const locale = useLocale(), t = search[locale], c = common[locale], geo = useGeo(), router = useRouter();
  const [pending, start] = useTransition();
  const [q, setQ] = useOptimistic(query); // tanlov javobni kutmay ko'rinadi
  const [draft, setDraft] = useState<ListingQuery | null>(null);
  const [hot, setHot] = useState<number | null>(null);
  const counter = useRef<HTMLParagraphElement>(null);
  const map = view === 'map', on = activeFilters(q);
  const blank = !total && !q.bbox; // telefonda bo'sh xarita o'rniga nima qilish kerakligi ko'rinadi (xaritani surib kelgan bo'lsa — xarita qoladi)
  const value = (key: FilterKey) => (on.some((f) => f.key === key) ? filterLabel(key, q, locale, geo) : undefined);

  const go = (patch: ListingQuery, how: 'push' | 'replace' = 'push') => start(() => {
    const next = change(q, patch);
    setQ(next);
    router[how](href(locale, searchPath(next, view)), { scroll: false });
  });
  /** Chip yo'qolganda fokus o'rnida qolgan chipga, hech biri qolmasa — natijalar soniga o'tadi. */
  const remove = (e: MouseEvent<HTMLButtonElement>, f: ActiveFilter) => {
    const left = activeFilters(change(q, f.patch)), next = left[Math.min(on.indexOf(f), left.length - 1)];
    (next ? e.currentTarget.closest('ul')!.querySelector<HTMLElement>(`[data-key="${next.key}"]`) : counter.current)?.focus();
    go(f.patch);
  };
  const hover = (e: SyntheticEvent) => setHot(Number((e.target as Element).closest<HTMLElement>('[data-id]')?.dataset.id) || null);
  const views = [{ v: 'grid', I: LayoutGrid }, { v: 'list', I: List }, { v: 'map', I: MapIcon }] as const;

  const head = (
    <div className="pt-6">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
        <div className="min-w-0">
          {!map && <h1 className="text-2xl md:text-4xl">{title}</h1>}
          <p ref={counter} tabIndex={-1} role="status" className={map ? 'text-lg font-semibold' : 'mt-2 text-ink-2'}>{pending ? t.updating : t.count(total)}</p>
        </div>
        <div className="flex w-full items-center gap-2 md:w-auto">
          <SaveSearch q={q} />
          <BarSelect label={t.sort} on={false} className="flex-1 sm:flex-none" value={q.sort ?? 'new'} onChange={(e) => go({ sort: e.target.value as Sort })}>{Object.entries(c.sort).map(([v, text]) => <option key={v} value={v}>{text}</option>)}</BarSelect>
        </div>
      </div>
      {on.length > 0 && (
        <ul aria-label={t.chip.list} className="-mx-4 mt-3 flex gap-2 overflow-x-auto px-4 py-1 md:mx-0 md:flex-wrap md:overflow-visible md:px-0">
          {on.map((f) => {
            const text = filterLabel(f.key, q, locale, geo);
            return <li key={f.key} className="max-w-full shrink-0"><button type="button" data-key={f.key} aria-label={t.chip.remove(text)} onClick={(e) => remove(e, f)} className="flex min-h-11 max-w-full items-center gap-2 rounded-control bg-soft pl-3.5 pr-2.5 transition-colors duration-150 hover:bg-soft-strong"><span className="truncate">{text}</span><X size={18} strokeWidth={1.75} aria-hidden className="shrink-0 text-ink-3" /></button></li>;
          })}
          {on.length > 1 && <li className="shrink-0"><button type="button" onClick={() => { counter.current?.focus(); go(Object.assign({}, ...on.map((f) => f.patch))); }} className="min-h-11 rounded-control px-3 font-medium text-anor-ink transition-colors duration-150 hover:bg-anor-soft">{t.chip.clear}</button></li>}
        </ul>
      )}
    </div>
  );
  // Xarita yonida ustun tor: surat kichrayadi, aks holda uzun narx yurakcha ostiga kirib ketadi.
  const results = <div aria-busy={pending} className={`mt-6 transition-opacity duration-200 ${pending ? 'opacity-60' : ''} ${map ? 'lg:max-xl:[&_article]:grid-cols-[10.5rem_1fr] lg:max-xl:[&_article]:gap-4' : ''}`}>{children}</div>;

  return (
    <>
      <div role="search" aria-label={t.filters} className="sticky top-[65px] z-20 border-b bg-bg">
        <div className="wrap flex items-center gap-2 py-2">
          <BarSelect label={t.deal} on={!!q.deal} className="flex-1 md:max-w-48" value={q.deal ?? ''} onChange={(e) => go({ deal: (e.target.value || undefined) as ListingQuery['deal'] })}>
            <option value="">{t.anyDeal}</option>{DEALS.map((d) => <option key={d} value={d}>{c.deal[d]}</option>)}
          </BarSelect>
          <BarSelect label={t.type} on={!!q.type} className="hidden flex-1 md:block md:max-w-48" value={q.type ?? ''} onChange={(e) => go({ type: (e.target.value || undefined) as ListingQuery['type'] })}>
            <option value="">{t.anyType}</option>{PROPERTY_TYPES.map((x) => <option key={x} value={x}>{c.type[x]}</option>)}
          </BarSelect>
          <BarPopover label={t.place} value={value('district') ?? value('region')} className="hidden flex-1 lg:block lg:max-w-52">{() => <PlaceFields q={q} set={go} />}</BarPopover>
          <BarPopover label={t.price} value={value('price')} className="hidden flex-1 lg:block lg:max-w-48">{(close) => <PriceForm key={`${q.priceFrom}-${q.priceTo}-${q.currency}`} q={q} go={(patch) => { close(); go(patch); }} />}</BarPopover>
          {q.type !== 'land' && q.type !== 'commercial' && <BarPopover label={t.rooms} value={value('rooms')} className="hidden flex-1 xl:block xl:max-w-44">{() => <RoomFields q={q} set={go} />}</BarPopover>}
          <button type="button" aria-haspopup="dialog" aria-label={on.length ? t.filtersOn(on.length) : undefined} onClick={() => setDraft(q)} className={buttonClass({ kind: 'secondary', className: 'shrink-0' })}>
            <SlidersHorizontal {...icon} className="hidden sm:block" />{t.filters}{on.length > 0 && <span className="grid size-6 place-items-center rounded-badge bg-anor text-sm text-on-anor">{on.length}</span>}
          </button>
          <nav aria-label={t.view.label} className="ml-auto flex shrink-0">
            {views.map(({ v, I }) => (
              <Link key={v} href={searchPath(q, v)} scroll={false} aria-label={t.view[v]} title={t.view[v]} aria-current={v === view ? 'true' : undefined}
                className={`size-11 place-items-center rounded-control transition-colors duration-150 ${v === view ? 'bg-soft text-anor-ink' : 'text-ink-2 hover:bg-soft hover:text-ink'} ${v === (map ? 'grid' : 'map') ? 'grid' : 'hidden md:grid'}`}><I {...icon} /></Link>
            ))}
          </nav>
        </div>
      </div>
      {map ? (
        <div className="lg:grid lg:grid-cols-2">
          <h1 className="sr-only">{title}</h1>
          <div className={`min-w-0 px-4 md:px-8 lg:block ${blank ? '' : 'hidden'}`} onMouseOver={hover} onFocus={hover} onMouseLeave={() => setHot(null)}>{head}{results}</div>
          <div className={`relative h-[calc(100dvh_-_183px_-_env(safe-area-inset-bottom))] min-h-80 md:h-[calc(100dvh_-_126px)] lg:sticky lg:top-[126px] lg:block lg:self-start ${blank ? 'hidden' : ''}`}>
            <ResultsMap q={q} hot={hot} total={total} onArea={(bbox) => go({ bbox }, 'replace')} />
          </div>
        </div>
      ) : <div className="wrap">{head}{results}</div>}
      <FilterSheet draft={draft} setDraft={setDraft} onApply={go} />
    </>
  );
}

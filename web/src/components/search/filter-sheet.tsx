'use client';
import { type FormEvent, useEffect, useState } from 'react';
import { CONDITIONS, DEALS, type ListingCard, type ListingQuery, type Page, PROPERTY_TYPES } from '@shared';
import { common } from '@/i18n/common';
import { search } from '@/i18n/search';
import { api } from '@/lib/api';
import { toQuery } from '@/lib/search';
import { useLocale } from '../link';
import { Button } from '../ui/button';
import { Dialog } from '../ui/dialog';
import { Checkbox, Choice, Input, Select } from '../ui/field';
import { AreaFields, PlaceFields, PriceFields, RoomFields } from './fields';
import { change, tidy } from './logic';

const DAYS = [1, 3, 7, 30];

/** Hamma filtrlar. `draft` — hali qo'llanmagan tanlov (null bo'lsa panel yopiq); tugmada mos e'lonlar soni jonli turadi. */
export function FilterSheet({ draft, setDraft, onApply }: { draft: ListingQuery | null; setDraft: (q: ListingQuery | null) => void; onApply: (q: ListingQuery) => void }) {
  const locale = useLocale(), t = search[locale], c = common[locale], q = draft ?? {};
  const [count, setCount] = useState<number | null>(null);
  const set = (patch: ListingQuery) => setDraft(change(q, patch));
  const key = draft && toQuery({ ...tidy(draft), page: undefined, sort: undefined, limit: 1 });

  useEffect(() => {
    if (!key) return;
    const stop = new AbortController();
    const wait = setTimeout(() => api<Page<ListingCard>>(`/listings?${key}`, { signal: stop.signal }).then((p) => setCount(p.total)).catch(() => !stop.signal.aborted && setCount(null)), 300);
    return () => { clearTimeout(wait); stop.abort(); };
  }, [key]);

  const label = count === null ? t.showAny : count ? t.show(count) : t.showNone;
  const any = (text: string) => ({ value: '' as const, label: text });
  return (
    <Dialog side open={!!draft} onClose={() => setDraft(null)} title={t.filters} footer={<>
      <Button kind="ghost" onClick={() => setDraft({ ...Object.fromEntries(Object.keys(q).map((k) => [k, undefined])), sort: q.sort })}>{c.action.reset}</Button>
      <Button type="submit" form="filters" className="flex-1">{label}</Button>
    </>}>
      <form id="filters" onSubmit={(e: FormEvent) => { e.preventDefault(); onApply(q); setDraft(null); }} className="grid gap-6">
        <Choice legend={t.deal} name="deal" value={q.deal ?? ''} options={[any(c.action.all), ...DEALS.map((value) => ({ value, label: c.deal[value] }))]} onChange={(v) => set({ deal: v || undefined })} />
        <Choice legend={t.type} name="type" value={q.type ?? ''} options={[any(c.action.all), ...PROPERTY_TYPES.map((value) => ({ value, label: c.type[value] }))]} onChange={(v) => set({ type: v || undefined })} />
        <PlaceFields q={q} set={set} />
        <PriceFields q={q} set={set} />
        {q.type !== 'land' && q.type !== 'commercial' && <RoomFields q={q} set={set} />}
        <AreaFields q={q} set={set} />
        <Select label={t.condition} value={q.condition ?? ''} onChange={(e) => set({ condition: (e.target.value || undefined) as ListingQuery['condition'] })}>
          <option value="">{t.anyCondition}</option>{CONDITIONS.map((x) => <option key={x} value={x}>{c.condition[x]}</option>)}
        </Select>
        <Select label={t.days} value={q.days ?? ''} onChange={(e) => set({ days: Number(e.target.value) || undefined })}>
          <option value="">{t.anyDays}</option>{[...new Set([...DAYS, ...(q.days ? [q.days] : [])])].map((n) => <option key={n} value={n}>{t.lastDays(n)}</option>)}
        </Select>
        <Input label={t.words} hint={t.wordsHint} value={q.q ?? ''} maxLength={100} enterKeyHint="search" onChange={(e) => set({ q: e.target.value || undefined })} />
        <div>
          <Checkbox label={t.owner} checked={!!q.owner} onChange={(e) => set({ owner: e.target.checked || undefined })} />
          <Checkbox label={c.mortgageOk} checked={!!q.mortgage} onChange={(e) => set({ mortgage: e.target.checked || undefined })} />
        </div>
        <p role="status" className="sr-only">{label}</p>
      </form>
    </Dialog>
  );
}

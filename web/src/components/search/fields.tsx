'use client';
import type { ListingQuery } from '@shared';
import { common } from '@/i18n/common';
import { search } from '@/i18n/search';
import { num } from '@/lib/format';
import { useLocale } from '../link';
import { useGeo } from '../providers';
import { Choice, Input, Select } from '../ui/field';

// Panel va tepadagi qator bitta maydonlardan foydalanadi: qiymat tashqarida, o'zgarish `set` orqali.
type Props = { q: ListingQuery; set: (patch: ListingQuery) => void };

/** Son yozilayotganda minglar ajratib ko'rsatiladi: 1 200 000 000 ni nollarini sanab o'tirmasdan o'qish uchun. */
const digits = (v: string) => Number(v.replace(/\D/g, '').slice(0, 13)) || undefined;
const shown = (n?: number) => (n ? num(n) : '');

export function PriceFields({ q, set }: Props) {
  const locale = useLocale(), t = search[locale], unit = q.currency === 'uzs' ? common[locale].sum : '$';
  return (
    <div className="grid gap-4">
      <Choice legend={t.currency} name="currency" value={q.currency ?? 'usd'} options={[{ value: 'usd', label: t.usd }, { value: 'uzs', label: t.uzs }]} onChange={(currency) => set({ currency })} />
      <div className="grid grid-cols-2 gap-3">
        <Input label={`${t.from}, ${unit}`} inputMode="numeric" autoComplete="off" value={shown(q.priceFrom)} onChange={(e) => set({ priceFrom: digits(e.target.value) })} />
        <Input label={`${t.to}, ${unit}`} inputMode="numeric" autoComplete="off" value={shown(q.priceTo)} onChange={(e) => set({ priceTo: digits(e.target.value) })} />
      </div>
    </div>
  );
}

export function AreaFields({ q, set }: Props) {
  const t = search[useLocale()];
  return (
    <fieldset>
      <legend className="mb-1.5 text-sm font-medium text-ink-2">{t.area}, m²</legend>
      <div className="grid grid-cols-2 gap-3">
        <Input label={t.from} inputMode="numeric" autoComplete="off" value={shown(q.areaFrom)} onChange={(e) => set({ areaFrom: digits(e.target.value) })} />
        <Input label={t.to} inputMode="numeric" autoComplete="off" value={shown(q.areaTo)} onChange={(e) => set({ areaTo: digits(e.target.value) })} />
      </div>
    </fieldset>
  );
}

export function RoomFields({ q, set }: Props) {
  const t = search[useLocale()], on = q.rooms ?? [];
  return (
    <fieldset>
      <legend className="mb-1.5 text-sm font-medium text-ink-2">{t.rooms}</legend>
      <div className="flex gap-1.5">
        {[1, 2, 3, 4, 5].map((n) => (
          <label key={n} className="grid h-11 min-w-11 flex-1 cursor-pointer place-items-center rounded-control border border-line-strong bg-surface transition-colors duration-150 hover:bg-sunken has-checked:border-anor has-checked:bg-anor has-checked:text-on-anor has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-anor-ink">
            <input type="checkbox" className="sr-only" checked={on.includes(n)} onChange={() => { const next = on.includes(n) ? on.filter((x) => x !== n) : [...on, n].sort(); set({ rooms: next.length ? next : undefined }); }} />{n === 5 ? '5+' : n}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function PlaceFields({ q, set }: Props) {
  const t = search[useLocale()], geo = useGeo(), region = geo.find((r) => r.id === q.region);
  return (
    <div className="grid gap-4">
      <Select label={t.region} value={q.region ?? ''} onChange={(e) => set({ region: Number(e.target.value) || undefined })}>
        <option value="">{t.anyRegion}</option>{geo.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
      </Select>
      <Select label={t.district} value={q.district ?? ''} disabled={!region} hint={region ? undefined : t.pickRegion} onChange={(e) => set({ district: Number(e.target.value) || undefined })}>
        <option value="">{t.anyDistrict}</option>{region?.districts.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
      </Select>
    </div>
  );
}

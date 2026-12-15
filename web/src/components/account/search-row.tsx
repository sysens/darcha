'use client';
import { Pencil, Trash2 } from 'lucide-react';
import { type SubmitEvent, useState } from 'react';
import type { SavedSearch } from '@shared';
import { account } from '@/i18n/account';
import { common } from '@/i18n/common';
import { api } from '@/lib/api';
import { price } from '@/lib/format';
import { parseQuery, toQuery } from '@/lib/search';
import { Link, useLocale } from '../link';
import { useGeo } from '../providers';
import { Button, IconButton } from '../ui/button';
import { Dialog } from '../ui/dialog';
import { Checkbox, Input } from '../ui/field';
import { Badge } from '../ui/misc';
import { Confirm } from './confirm';
import { useAct } from './use-act';

/** Filtrlar odam tilida: "Ijara, Kvartira, 2, 3 xonali, Chilonzor tumani, $500 gacha". */
function useSummary(query: SavedSearch['query']) {
  const locale = useLocale(), t = account[locale].searches, c = common[locale], geo = useGeo();
  const q = parseQuery(query), region = geo.find((r) => r.id === q.region), money = (n: number) => price(n, q.currency ?? 'usd', locale);
  const range = (from: number | undefined, to: number | undefined, show: (n: number) => string) => [from && t.from(show(from)), to && t.to(show(to))].filter(Boolean).join(' ');
  return [
    q.q && `«${q.q}»`, q.deal && c.deal[q.deal], q.type && c.type[q.type], q.rooms && t.rooms(q.rooms.map((n) => (n === 5 ? '5+' : n)).join(', ')),
    region?.districts.find((d) => d.id === q.district)?.name ?? region?.name, range(q.priceFrom, q.priceTo, money), range(q.areaFrom, q.areaTo, (n) => `${n} m²`),
    q.condition && c.condition[q.condition], q.owner && c.owner, q.mortgage && c.mortgageOk, q.vip && t.vip, q.days && t.days(q.days), q.seller && t.seller, q.bbox && t.area,
  ].filter(Boolean).join(', ') || t.all;
}

export function SearchRow({ s }: { s: SavedSearch }) {
  const locale = useLocale(), t = account[locale].searches, c = common[locale].action;
  const [open, setOpen] = useState<'rename' | 'remove' | null>(null), [notify, setNotify] = useState(s.notify);
  const { busy, fields, act } = useAct(), summary = useSummary(s.query), path = `/me/searches/${s.id}`;

  async function toggle(on: boolean) {
    setNotify(on);
    if (!(await act(() => api(path, { method: 'PATCH', body: { notify: on } }), on ? t.notifyOn : t.notifyOff))) setNotify(!on);
  }
  async function rename(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    const name = new FormData(e.currentTarget).get('name');
    if (await act(() => api(path, { method: 'PATCH', body: { name } }), t.saved)) setOpen(null);
  }
  return (
    <li className="border-b py-5">
      <div className="flex items-start gap-2">
        <div className="relative min-w-0 flex-1">
          <h2 className="break-words font-sans text-lg font-medium leading-snug tracking-normal">
            {/* Ochilganda yangi e'lonlar hisobi nolga tushadi; javobini kutmaymiz. */}
            <Link href={`/search?${toQuery(parseQuery(s.query))}`} onClick={() => void api(`${path}/seen`, { method: 'POST' }).catch(() => {})} className="after:absolute after:inset-0 hover:text-anor-ink">{s.name}</Link>
            {s.newCount > 0 && <span className="ml-2 inline-block align-middle tracking-normal"><Badge tone="lit">{t.fresh(s.newCount)}</Badge></span>}
          </h2>
          {summary !== s.name && <p className="mt-1 text-ink-2">{summary}</p>}
        </div>
        <IconButton label={`${t.rename}: ${s.name}`} onClick={() => setOpen('rename')}><Pencil size={20} strokeWidth={1.75} /></IconButton>
        <IconButton label={`${c.delete}: ${s.name}`} onClick={() => setOpen('remove')} className="-mr-3"><Trash2 size={20} strokeWidth={1.75} /></IconButton>
      </div>
      <Checkbox label={t.notify} checked={notify} onChange={(e) => toggle(e.target.checked)} className="mt-1 w-fit text-ink-2" />

      <Dialog open={open === 'rename'} onClose={() => setOpen(null)} title={t.rename}>
        <form onSubmit={rename} className="grid gap-5"><Input name="name" label={t.name} defaultValue={s.name} maxLength={80} required error={fields.name} /><Button type="submit" busy={busy}>{c.save}</Button></form>
      </Dialog>
      <Confirm open={open === 'remove'} title={t.removeTitle} action={c.delete} danger busy={busy} onClose={() => setOpen(null)}
        onConfirm={async () => { if (await act(() => api(path, { method: 'DELETE' }), t.removed)) setOpen(null); }}><p>{t.removeText(s.name)}</p></Confirm>
    </li>
  );
}

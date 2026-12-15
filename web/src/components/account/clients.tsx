'use client';
import { Pencil, Phone, Plus } from 'lucide-react';
import { type SubmitEvent, useEffect, useState } from 'react';
import { type AgentClient, CURRENCIES, LEAD_INTENTS, LEAD_STATUSES, type LeadStatus } from '@shared';
import { account } from '@/i18n/account';
import { common } from '@/i18n/common';
import { api } from '@/lib/api';
import { date, phone, price } from '@/lib/format';
import { useLocale } from '../link';
import { Button, buttonClass, IconButton } from '../ui/button';
import { Dialog } from '../ui/dialog';
import { Choice, Input, inputClass, Select, Textarea } from '../ui/field';
import { Empty, PageHead } from '../ui/misc';
import { Picker } from '../ui/select';
import { Confirm } from './confirm';
import { useAct } from './use-act';

function ClientForm({ c, onDone, onRemove }: { c?: AgentClient; onDone: () => void; onRemove: () => void }) {
  const locale = useLocale(), t = account[locale].clients, w = common[locale], { busy, fields, act } = useAct();
  async function save(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget), s = (k: string) => String(f.get(k) ?? '').trim();
    const body = { name: s('name'), phone: s('phone'), intent: s('intent'), budget: Number(s('budget').replace(/\D/g, '')) || null, currency: s('currency'), status: s('status'), note: s('note') || null };
    if (await act(() => api(c ? `/me/clients/${c.id}` : '/me/clients', { method: c ? 'PATCH' : 'POST', body }), c ? t.saved : t.added)) onDone();
  }
  return (
    <form onSubmit={save} className="grid gap-4">
      <Input name="name" label={t.name} defaultValue={c?.name} required maxLength={100} autoComplete="off" error={fields.name} />
      <Input name="phone" type="tel" label={t.phone} defaultValue={c && phone(c.phone)} placeholder="+998 90 123 45 67" required autoComplete="off" error={fields.phone} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Select name="intent" label={t.intent} defaultValue={c?.intent ?? 'buy'} error={fields.intent}>{LEAD_INTENTS.map((x) => <option key={x} value={x}>{w.intent[x]}</option>)}</Select>
        <Select name="status" label={t.filter} defaultValue={c?.status ?? 'new'} error={fields.status}>{LEAD_STATUSES.map((x) => <option key={x} value={x}>{t.status[x]}</option>)}</Select>
      </div>
      <div className="grid grid-cols-[1fr_7rem] gap-4">
        <Input name="budget" inputMode="numeric" label={t.budget} optional={t.optional} defaultValue={c?.budget ?? ''} maxLength={13} autoComplete="off" error={fields.budget} />
        <Select name="currency" label={t.currency} defaultValue={c?.currency ?? 'usd'}>{CURRENCIES.map((x) => <option key={x} value={x}>{x === 'usd' ? '$' : w.sum}</option>)}</Select>
      </div>
      <Textarea name="note" label={t.note} optional={t.optional} defaultValue={c?.note ?? ''} placeholder={t.notePlaceholder} maxLength={2000} error={fields.note} />
      <div className="flex flex-wrap gap-3"><Button type="submit" busy={busy} className="flex-1">{w.action.save}</Button>{c && <Button kind="danger" onClick={onRemove}>{t.remove}</Button>}</div>
    </form>
  );
}

function ClientRow({ c, onEdit }: { c: AgentClient; onEdit: () => void }) {
  const locale = useLocale(), t = account[locale].clients, { act } = useAct();
  // Yangi holat darhol ko'rinadi; server javobi (updatedAt) kelgach yoki xatoda haqiqiy qiymatga qaytamiz.
  const [next, setNext] = useState<string | null>(null);
  useEffect(() => setNext(null), [c.updatedAt]);
  async function move(status: string) {
    setNext(status);
    if (!(await act(() => api(`/me/clients/${c.id}`, { method: 'PATCH', body: { status } }), t.saved))) setNext(null);
  }
  return (
    <li className="grid gap-x-6 gap-y-3 border-b py-4 md:grid-cols-[minmax(0,1fr)_auto] md:items-center">
      <div className="min-w-0 break-words">
        <h2 className="font-sans text-lg font-medium tracking-normal">{c.name}</h2>
        <p className="text-ink-2">{common[locale].intent[c.intent]}{c.budget && <span className="block sm:ml-4 sm:inline">{t.budgetIs(price(c.budget, c.currency, locale))}</span>}</p>
        {c.note && <p className="mt-1 whitespace-pre-line text-ink-2">{c.note}</p>}
        <p className="mt-1 text-sm text-ink-3">{t.updated(date(c.updatedAt, locale))}</p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <a href={`tel:${c.phone}`} aria-label={t.call(c.name)} className={buttonClass({ kind: 'secondary' })}><Phone size={20} strokeWidth={1.75} aria-hidden />{phone(c.phone)}</a>
        <Picker aria-label={t.statusOf(c.name)} value={next ?? c.status} onChange={(e) => move(e.target.value)} className={`${inputClass} flex w-auto! items-center gap-2`}>{LEAD_STATUSES.map((x) => <option key={x} value={x}>{t.status[x]}</option>)}</Picker>
        <IconButton label={t.edit(c.name)} onClick={onEdit}><Pencil size={20} strokeWidth={1.75} /></IconButton>
      </div>
    </li>
  );
}

export function Clients({ list }: { list: AgentClient[] }) {
  const locale = useLocale(), t = account[locale].clients, nav = account[locale].nav, all = common[locale].action.all;
  const [status, setStatus] = useState<LeadStatus | 'all'>('all'), [edit, setEdit] = useState<AgentClient | 'new' | null>(null), [remove, setRemove] = useState<AgentClient | null>(null);
  const { busy, act } = useAct();
  const shown = list.filter((c) => status === 'all' || c.status === status), count = (s: LeadStatus) => list.filter((c) => c.status === s).length;
  const add = <Button onClick={() => setEdit('new')}><Plus size={20} strokeWidth={1.75} aria-hidden />{t.add}</Button>, c = edit === 'new' ? undefined : edit ?? undefined;
  return (
    <>
      <PageHead title={nav.clients} lead={t.lead}>{list.length > 0 && add}</PageHead>
      {!list.length ? <Empty title={t.empty} hint={t.emptyHint}>{add}</Empty> : (
        <>
          <Choice legend={t.filter} hideLegend name="status" value={status} onChange={setStatus} className="mb-5"
            options={[{ value: 'all', label: `${all} ${list.length}` }, ...LEAD_STATUSES.map((s) => ({ value: s, label: `${t.status[s]} ${count(s)}` }))]} />
          {shown.length ? <ul className="border-t">{shown.map((x) => <ClientRow key={x.id} c={x} onEdit={() => setEdit(x)} />)}</ul> : <Empty title={t.none} hint={t.noneHint} />}
        </>
      )}
      <Dialog open={!!edit} onClose={() => setEdit(null)} title={c ? t.editTitle : t.addTitle}>
        <ClientForm c={c} onDone={() => setEdit(null)} onRemove={() => { setRemove(c!); setEdit(null); }} />
      </Dialog>
      <Confirm open={!!remove} title={t.removeTitle} action={t.remove} danger busy={busy} onClose={() => setRemove(null)}
        onConfirm={async () => { if (await act(() => api(`/me/clients/${remove!.id}`, { method: 'DELETE' }), t.removed)) setRemove(null); }}><p>{remove && t.removeText(remove.name)}</p></Confirm>
    </>
  );
}

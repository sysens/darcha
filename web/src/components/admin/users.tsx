'use client';
import { type FormEvent, type ReactNode, useState } from 'react';
import type { AdminUser, Role } from '@shared';
import { admin } from '@/i18n/admin';
import { common } from '@/i18n/common';
import { num, phone, price, when } from '@/lib/format';
import { Link, useLocale } from '../link';
import { useMe } from '../providers';
import { Button } from '../ui/button';
import { Dialog } from '../ui/dialog';
import { Choice, Input, Select } from '../ui/field';
import { Badge } from '../ui/misc';
import { link } from './logic';
import { Confirm, useAct } from './shared';

const ROLES: Role[] = ['user', 'agent', 'admin'];
const MAX = 50_000_000; // API chegarasi

export function UserRows({ items }: { items: AdminUser[] }) {
  const locale = useLocale(), t = admin[locale].user, c = common[locale];
  const [openId, setOpenId] = useState<number>(), open = items.find((u) => u.id === openId), [blocking, setBlocking] = useState(false), { busy, act } = useAct();
  return (
    <>
      {items.map((u) => (
        <li key={u.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 border-b py-3 md:grid-cols-[minmax(0,2fr)_minmax(0,1.2fr)_minmax(0,1.2fr)_auto] md:gap-x-6">
          <div className="min-w-0"><h2 className="truncate font-sans text-base font-medium tracking-normal">{u.name ?? t.unnamed}</h2><a href={`tel:${u.phone}`} className="inline-flex items-center text-ink-2 hover:text-anor-ink max-md:min-h-11">{phone(u.phone)}</a></div>
          <p className="flex flex-wrap gap-1.5 max-md:order-last max-md:col-span-2"><Badge>{t.roles[u.role]}</Badge>{u.verified && <Badge tone="ok">{c.verified}</Badge>}{u.blocked && <Badge tone="err">{t.blocked}</Badge>}</p>
          <div className="max-md:order-last max-md:col-span-2"><p className="font-medium">{price(u.balance, 'uzs', locale)}</p><p className="text-sm text-ink-3">{t.listings(num(u.listings))}</p></div>
          <Button kind="outline" onClick={() => setOpenId(u.id)} aria-label={`${t.manage}: ${u.name ?? phone(u.phone)}`}>{t.manage}</Button>
        </li>
      ))}
      <Dialog side open={!!open} onClose={() => setOpenId(undefined)} title={open ? open.name ?? phone(open.phone) : t.manage}>{open && <Panel key={open.id} u={open} onBlock={() => setBlocking(true)} />}</Dialog>
      {/* Panel ichida emas: React'da ichki dialogning close hodisasi tashqisiga ham yetib, panelni yopib qo'yadi. */}
      <Confirm open={blocking && !!open} onClose={() => setBlocking(false)} title={t.blockTitle} text={t.blockText} action={t.block} busy={busy}
        onConfirm={() => void act(`/admin/users/${openId}`, { method: 'PATCH', body: { blocked: true } }, admin[locale].list.changed, () => setBlocking(false))} />
    </>
  );
}

const Part = ({ title, children }: { title: string; children: ReactNode }) => <section className="grid justify-items-start gap-3 border-t py-5"><h3 className="text-lg">{title}</h3>{children}</section>;

function Panel({ u, onBlock }: { u: AdminUser; onBlock: () => void }) {
  const locale = useLocale(), t = admin[locale].user, saved = admin[locale].list.changed, self = useMe()?.id === u.id;
  const { busy, act } = useAct(), [role, setRole] = useState(u.role);
  const patch = (body: { role?: Role; blocked?: boolean; verified?: boolean }) => act(`/admin/users/${u.id}`, { method: 'PATCH', body }, saved);
  return (
    <>
      <p className="text-ink-2">{phone(u.phone)}</p>
      <p className="text-ink-2">{t.since}: {when(u.createdAt, locale)}</p>
      <Link href={link('/admin/listings', { status: 'all', q: u.phone })} className="mb-3 inline-flex min-h-11 items-center text-anor-ink underline decoration-line-strong underline-offset-4 hover:decoration-current">{t.seeListings} ({num(u.listings)})</Link>
      <Balance u={u} />
      <Part title={t.verified}>
        <p className="text-ink-2">{u.verified ? t.verifiedOn : t.verifiedOff}</p>
        <Button kind="secondary" disabled={busy} onClick={() => patch({ verified: !u.verified })}>{u.verified ? t.unverify : t.verify}</Button>
      </Part>
      <Part title={t.role}>
        {self ? <p className="text-ink-2">{t.self}</p> : (
          <form className="flex w-full flex-wrap items-end gap-2" onSubmit={(e) => { e.preventDefault(); void patch({ role }); }}>
            <Select label={t.role} hint={t.roleHint} value={role} onChange={(e) => setRole(e.target.value as Role)} className="w-full">{ROLES.map((r) => <option key={r} value={r}>{t.roles[r]}</option>)}</Select>
            <Button type="submit" kind="secondary" disabled={busy || role === u.role}>{common[locale].action.save}</Button>
          </form>
        )}
      </Part>
      {!self && (
        <Part title={t.access}>
          <p className="text-ink-2">{u.blocked ? t.blockedText : t.activeText}</p>
          {u.blocked ? <Button kind="secondary" disabled={busy} onClick={() => patch({ blocked: false })}>{t.unblock}</Button> : <Button kind="danger" disabled={busy} onClick={onBlock}>{t.block}</Button>}
        </Part>
      )}
    </>
  );
}

function Balance({ u }: { u: AdminUser }) {
  const locale = useLocale(), t = admin[locale].balance, { busy, act } = useAct();
  const [way, setWay] = useState<'plus' | 'minus'>('plus'), [raw, setRaw] = useState(''), [note, setNote] = useState(''), [errors, setErrors] = useState<Record<string, string>>({});
  const sum = (n: number) => price(n, 'uzs', locale);
  const size = Number(raw), amount = way === 'plus' ? size : -size, after = u.balance + amount;
  const wrong = after < 0 ? t.negative : size > MAX ? t.tooBig : undefined;
  async function submit(e: FormEvent) {
    e.preventDefault();
    if (busy || wrong) return;
    const local = { ...(!size && { amount: 'required' }), ...(note.trim().length < 3 && { note: note.trim() ? 'too_short' : 'required' }) };
    setErrors(local);
    if (Object.keys(local).length) return;
    const fail = await act(`/admin/users/${u.id}/balance`, { body: { amount, note: note.trim() } }, t.done, () => { setRaw(''); setNote(''); });
    if (fail) setErrors(fail.fields);
  }
  return (
    <Part title={t.title}>
      <form onSubmit={submit} className="grid w-full gap-4">
        <Choice legend={t.way} name="way" value={way} options={[{ value: 'plus', label: t.plus }, { value: 'minus', label: t.minus }]} onChange={setWay} />
        <Input label={t.amount} inputMode="numeric" autoComplete="off" value={raw} onChange={(e) => setRaw(e.target.value.replace(/\D/g, '').slice(0, 9))} suffix={common[locale].sum} error={wrong ?? errors.amount} />
        <Input label={t.note} value={note} onChange={(e) => setNote(e.target.value)} maxLength={300} hint={t.noteHint} error={errors.note} />
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 rounded-control bg-sunken p-4" aria-live="polite">
          <dt className="text-ink-2">{t.now}</dt><dd className="text-right">{sum(u.balance)}</dd>
          <dt className="text-ink-2">{t.change}</dt><dd className={`text-right ${size ? (way === 'plus' ? 'text-ok-ink' : 'text-err') : ''}`}>{size > 0 && (way === 'plus' ? '+' : '−')}{sum(size)}</dd>
          <dt className="font-medium">{t.after}</dt><dd className="text-right font-semibold">{after < 0 && '−'}{sum(Math.abs(after))}</dd>
        </dl>
        <Button type="submit" busy={busy} disabled={busy} className="justify-self-start">{size ? (way === 'plus' ? t.add : t.take)(sum(size)) : t.submit}</Button>
      </form>
    </Part>
  );
}

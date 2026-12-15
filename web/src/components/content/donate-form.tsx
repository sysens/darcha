'use client';
import { useRouter } from 'next/navigation';
import { type FormEvent, useState } from 'react';
import { common } from '@/i18n/common';
import { supporters } from '@/i18n/content';
import { api, ApiFail } from '@/lib/api';
import { num, price } from '@/lib/format';
import { useLocale } from '../link';
import { useMe } from '../providers';
import { Button, ButtonLink } from '../ui/button';
import { Checkbox, Choice, Input } from '../ui/field';
import { useToast } from '../ui/toast';

const PRESETS = ['10000', '25000', '50000', '100000'];
const MIN = 1000, MAX = 50_000_000; // API chegarasi bilan bir xil

export function DonateForm() {
  const locale = useLocale(), t = supporters[locale], me = useMe(), toast = useToast(), router = useRouter();
  const [pick, setPick] = useState('25000'), [own, setOwn] = useState(''), [anonymous, setAnonymous] = useState(false);
  const [busy, setBusy] = useState(false), [error, setError] = useState<'range' | 'poor' | null>(null);
  if (!me) return <div className="grid justify-items-start gap-4"><p className="text-ink-2">{t.login}</p><ButtonLink href="/login?next=/supporters">{common[locale].nav.login}</ButtonLink></div>;

  const amount = Number(pick === 'other' ? own.replace(/\D/g, '') : pick), valid = amount >= MIN && amount <= MAX;
  async function give(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    if (!valid) return setError('range');
    setBusy(true); setError(null);
    try {
      await api('/supporters', { body: { amount, anonymous } });
      toast.ok(t.thanks);
      router.refresh();
    } catch (err) {
      if (err instanceof ApiFail && err.status === 402) setError('poor');
      else toast.fail(err);
    } finally { setBusy(false); }
  }
  return (
    <form onSubmit={give} noValidate className="grid justify-items-start gap-4">
      <Choice legend={t.amount} name="amount" value={pick} onChange={(v) => { setPick(v); setError(null); }} options={[...PRESETS.map((value) => ({ value, label: num(Number(value)) })), { value: 'other', label: t.other }]} />
      {pick === 'other' && <Input label={t.otherLabel} inputMode="numeric" autoComplete="off" value={own} onChange={(e) => setOwn(e.target.value)} onBlur={() => amount && setOwn(num(amount))} error={error === 'range' ? t.range : undefined} hint={t.range} className="w-full max-w-xs" />}
      <Checkbox checked={anonymous} onChange={(e) => setAnonymous(e.target.checked)} label={t.anonymous} />
      <Button type="submit" busy={busy} className="h-auto! min-h-11 max-w-full py-2 whitespace-normal!">{t.give(price(amount, 'uzs', locale))}</Button>
      <p className="text-sm text-ink-3">{t.balance(price(me.balance, 'uzs', locale))}</p>
      <div role="alert">{error === 'poor' && <div className="grid justify-items-start gap-3 rounded-control bg-err-soft p-4 text-err"><p>{t.poor}</p><ButtonLink href="/account/balance" kind="outline">{t.topUp}</ButtonLink></div>}</div>
    </form>
  );
}

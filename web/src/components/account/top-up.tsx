'use client';
import { type SubmitEvent, useState } from 'react';
import type { PaymentStart } from '@shared';
import { account } from '@/i18n/account';
import { common } from '@/i18n/common';
import { api } from '@/lib/api';
import { num, price } from '@/lib/format';
import { useLocale } from '../link';
import { Button, ButtonLink } from '../ui/button';
import { Choice, Input } from '../ui/field';
import { Empty } from '../ui/misc';
import { TOP_UP, needed } from './logic';
import { useAct } from './use-act';

const PRESETS = [25_000, 50_000, 100_000, 250_000].map((n) => ({ value: String(n), label: num(n) }));

/** need — tanlangan xizmatga yetmayotgan summa (so'm). */
export function TopUp({ providers, need }: { providers: string[]; need?: string }) {
  const locale = useLocale(), t = account[locale].balance, c = common[locale], short = needed(need);
  const [amount, setAmount] = useState(String(short ?? 50_000)), [provider, setProvider] = useState(providers[0]), [bad, setBad] = useState(false);
  const { busy, fields, act } = useAct(), sum = Number(amount), money = (n: number) => price(n, 'uzs', locale), limits = t.amountHint(num(TOP_UP.min), money(TOP_UP.max));
  if (!provider) return <Empty title={t.off} hint={t.offHint}><ButtonLink href="/help" kind="outline">{c.nav.help}</ButtonLink></Empty>;

  async function pay(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    if (sum < TOP_UP.min || sum > TOP_UP.max) return setBad(true);
    await act(async () => location.assign((await api<PaymentStart>('/payments', { body: { provider, amount: sum } })).url), undefined, false);
  }
  const set = (v: string) => { setAmount(v); setBad(false); };
  return (
    <form onSubmit={pay} noValidate className="grid gap-5">
      {short && <p className="rounded-control bg-anor-soft px-4 py-3 text-anor-ink">{t.need(money(short))}</p>}
      <Choice legend={t.presets} name="preset" value={PRESETS.find((p) => p.value === amount)?.value} options={PRESETS} onChange={set} />
      <Input label={t.amount} name="amount" inputMode="numeric" autoComplete="off" suffix={c.sum} value={amount} maxLength={9} hint={limits} error={bad || fields.amount ? limits : undefined} onChange={(e) => set(e.target.value.replace(/\D/g, '').replace(/^0+/, ''))} />
      <Choice legend={t.provider} name="provider" value={provider} options={providers.map((p) => ({ value: p, label: t.providers[p as keyof typeof t.providers] ?? p }))} onChange={setProvider} />
      <div className="grid justify-items-start gap-2">
        <Button type="submit" size="lg" busy={busy} disabled={!sum}>{t.pay(money(sum))}</Button>
        <p className="text-sm text-ink-3">{t.leave}</p>
      </div>
    </form>
  );
}

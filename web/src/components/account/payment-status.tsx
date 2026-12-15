'use client';
import { CircleCheck, CircleX, FlaskConical, Hourglass } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { account } from '@/i18n/account';
import { api } from '@/lib/api';
import { price } from '@/lib/format';
import { useLocale } from '../link';
import { Button, ButtonLink } from '../ui/button';
import { useAct } from './use-act';

export interface Payment { id: number; state: 'created' | 'pending' | 'paid' | 'cancelled'; amount: number; provider: string }

const EVERY = 2000, TRIES = 45; // bir yarim daqiqadan keyin o'zi so'ramaydi, "Yana tekshirish" tugmasi chiqadi
const look = { paid: ['bg-ok-soft text-ok-ink', CircleCheck], cancelled: ['bg-err-soft text-err', CircleX], test: ['bg-lit text-on-lit', FlaskConical], wait: ['bg-sunken text-ink-2', Hourglass], slow: ['bg-sunken text-ink-2', Hourglass] } as const;

export function PaymentStatus({ initial, test }: { initial: Payment; test: boolean }) {
  const locale = useLocale(), t = account[locale].payment, b = account[locale].balance, router = useRouter();
  const [p, setP] = useState(initial), [tries, setTries] = useState(0), [paying, setPaying] = useState(false);
  const { busy, act } = useAct();
  const settled = p.state === 'paid' || p.state === 'cancelled', asking = !settled && (!test || paying) && tries < TRIES;

  useEffect(() => {
    if (!asking) return;
    const stop = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const next = await api<Payment>(`/payments/${initial.id}`, { signal: stop.signal });
        setP(next);
        if (next.state === 'paid') router.refresh(); // sarlavha va kabinetdagi balans
      } catch { /* tarmoq uzilsa, keyingi urinishda yana so'raymiz */ }
      if (!stop.signal.aborted) setTries((n) => n + 1);
    }, tries ? EVERY : 300);
    return () => { clearTimeout(timer); stop.abort(); };
  }, [asking, tries, initial.id, router]);

  const step = settled ? (p.state as 'paid' | 'cancelled') : test && !paying ? 'test' : asking ? 'wait' : 'slow';
  const [tone, Icon] = look[step], sum = price(p.amount, 'uzs', locale);
  const [title, hint] = { paid: [t.paid, t.paidHint(sum)], cancelled: [t.cancelled, t.cancelledHint], test: [t.testTitle, t.testHint], wait: [t.wait, t.waitHint], slow: [t.slow, t.slowHint] }[step] as [string, string];
  return (
    <div className="wrap max-w-xl py-12">
      <div role="status" className="grid justify-items-start gap-3">
        <span className={`grid size-12 place-items-center rounded-control ${tone}`}><Icon size={24} strokeWidth={1.75} aria-hidden /></span>
        <h1 className="text-3xl">{title}</h1>
        <p className="max-w-prose text-ink-2">{hint}</p>
      </div>
      <dl className="mt-8 border-t">
        {[[t.sum, sum], [t.method, b.providers[p.provider as keyof typeof b.providers] ?? p.provider], [t.number, String(p.id)]].map(([k, v]) => <div key={k} className="flex justify-between gap-6 border-b py-3"><dt className="text-ink-3">{k}</dt><dd className="font-medium">{v}</dd></div>)}
      </dl>
      <div className="mt-8 flex flex-wrap gap-3">
        {step === 'test' && <Button busy={busy} onClick={async () => { if (await act(() => api(`/payments/${p.id}/test-pay`, { method: 'POST' }))) setPaying(true); }}>{t.testPay}</Button>}
        {step === 'slow' && <Button onClick={() => setTries(0)}>{t.check}</Button>}
        {(step === 'slow' || step === 'cancelled') && <ButtonLink href="/account/balance" kind="outline">{t.again}</ButtonLink>}
        {step === 'paid' && <ButtonLink href="/account/listings">{t.toListings}</ButtonLink>}
        {step !== 'slow' && step !== 'cancelled' && <ButtonLink href="/account/balance" kind="outline">{t.toBalance}</ButtonLink>}
      </div>
    </div>
  );
}

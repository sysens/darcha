'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import type { Me, Promo, PromoProduct } from '@shared';
import { href } from '@/i18n';
import { sell } from '@/i18n/sell';
import { api, ApiFail } from '@/lib/api';
import { price } from '@/lib/format';
import { Confirm } from '../account/confirm';
import { useLocale } from '../link';
import { Button, ButtonLink } from '../ui/button';
import { useToast } from '../ui/toast';

/** Nima o'zgarishining chizmasi: VIP — fasaddagi yorqin deraza, TOP va yangilash — ro'yxatdagi o'rin. */
function Picture({ code }: { code: Promo }) {
  if (code === 'vip') return (
    <svg viewBox="0 0 144 96" aria-hidden className="w-36 rounded-pane bg-facade-deep">
      {[0, 1, 2].flatMap((r) => [0, 1, 2, 3].map((c) => <rect key={`${r}${c}`} x={12 + c * 32} y={10 + r * 27} width="24" height="20" rx="2" className={r === 1 && c === 2 ? 'fill-lit-strong' : (r * 3 + c) % 4 === 1 ? 'fill-lit opacity-50' : 'fill-window-off'} />))}
      <rect x="72" y="33" width="32" height="28" rx="3" fill="none" strokeWidth="2" className="stroke-lit-strong" />
    </svg>
  );
  const row = (y: number, mine: boolean) => <g key={y}><rect x="10" y={y} width="20" height="14" rx="2" className={mine ? 'fill-lit-strong' : 'fill-line'} /><rect x="36" y={y + 1} width={mine ? 62 : 54} height="5" rx="2" className={mine ? 'fill-ink' : 'fill-line'} /><rect x="36" y={y + 9} width="34" height="4" rx="2" className="fill-line" /></g>;
  return (
    <svg viewBox="0 0 144 96" aria-hidden className="w-36 rounded-pane bg-sunken">
      {[9, 30, 51].map((y, i) => row(y, i === 0))}
      {code === 'top' ? <>{row(72, false)}<path d="M114 23V9h16v14l-8-5z" className="fill-anor" /></> : (
        <g fill="none" strokeWidth="2"><rect x="10" y="72" width="88" height="14" rx="2" strokeDasharray="4 4" className="stroke-line-strong" /><path d="M106 79h10c6 0 8-3 8-8V25c0-6-3-9-9-9h-7m6-6-6 6 6 6" className="stroke-anor" /></g>
      )}
    </svg>
  );
}

/** `active` — server tayyorlagan sana matni: { vip: "20-dekabr" }. */
export function PromoList({ id, promos, balance, credit, active }: { id: number; promos: PromoProduct[]; balance: number; credit: boolean; active: Partial<Record<Promo, string>> }) {
  const locale = useLocale(), t = sell[locale].promo, toast = useToast(), router = useRouter();
  const [ask, setAsk] = useState<{ p: PromoProduct; free: boolean } | null>(null), [busy, setBusy] = useState(false), [hasCredit, setHasCredit] = useState(credit);
  const sum = (n: number) => price(n, 'uzs', locale);
  async function buy() {
    const { p, free } = ask!;
    setBusy(true);
    try {
      await api(`/listings/${id}/promote`, { body: { promo: p.code, useCredit: free } });
      toast.ok(t.done);
    } catch (e) {
      if (e instanceof ApiFail && e.status === 402) {
        // Pul boshqa oynada sarflangan, sahifadagi `balance` eski: yetmagan summa yangi balansdan hisoblanadi.
        const left = await api<Me>('/me').then((me) => me.balance, () => 0);
        return router.push(href(locale, `/account/balance?need=${p.price - left}`));
      }
      if (e instanceof ApiFail && e.code === 'no_credits') setHasCredit(false); else toast.fail(e);
    } finally { setBusy(false); setAsk(null); }
    router.refresh();
  }
  return (
    <>
      <ul className="border-t">
        {promos.map((p) => (
          <li key={p.code} className="grid gap-x-8 gap-y-4 border-b py-7 sm:grid-cols-[9rem_minmax(0,1fr)]">
            <Picture code={p.code} />
            <div className="grid content-start gap-2">
              <h2 className="text-2xl">{t.name[p.code]}</h2>
              <p className="max-w-prose text-ink-2">{t.text[p.code](p.days ?? 0)}</p>
              {active[p.code] && <p className="max-w-prose text-ok-ink">{t.active(active[p.code]!)}</p>}
              <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-3">
                <p><span className="font-display text-xl font-semibold tracking-tight">{sum(p.price)}</span> <span className="text-ink-3">{p.days ? t.days(p.days) : t.once}</span></p>
                {balance >= p.price ? <Button onClick={() => setAsk({ p, free: false })}>{t.buy}</Button>
                  : <span className="flex flex-wrap items-center gap-x-4 gap-y-2"><ButtonLink href={`/account/balance?need=${p.price - balance}`} kind="secondary">{t.topUp}</ButtonLink><span className="text-ink-3">{t.short(sum(p.price - balance))}</span></span>}
                {p.code === 'vip' && hasCredit && <Button kind="outline" className="h-auto min-h-11 whitespace-normal py-2" onClick={() => setAsk({ p, free: true })}>{t.credit}</Button>}
                {p.code === 'vip' && credit && !hasCredit && <p role="status" className="text-ink-3">{t.noCredit}</p>}
              </div>
            </div>
          </li>
        ))}
      </ul>
      <Confirm open={!!ask} title={ask ? t.name[ask.p.code] : ''} action={ask?.free ? t.credit : t.buy} busy={busy} onConfirm={buy} onClose={() => setAsk(null)}>
        {ask && <p>{ask.free ? t.usesCredit : t.pays(sum(ask.p.price), sum(balance - ask.p.price))}</p>}
      </Confirm>
    </>
  );
}

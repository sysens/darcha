'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import type { Me, Plan } from '@shared';
import { href } from '@/i18n';
import { account } from '@/i18n/account';
import { api, ApiFail } from '@/lib/api';
import { date, num, price } from '@/lib/format';
import { useLocale } from '../link';
import { Button, ButtonLink } from '../ui/button';
import { Dialog } from '../ui/dialog';
import { Badge } from '../ui/misc';
import { useAct } from './use-act';

const FREE_LIMIT = 5; // docs/API.md: tarifsiz 5 ta faol yoki kutilayotgan e'lon
const cell = 'px-2 py-4 align-top sm:align-middle first:pl-0 last:pr-0 sm:px-4 lg:px-3 xl:px-4'; // lg'da yon menyu bor: 1024px'da jadval ustunga sig'sin

export function PlanTable({ plans, me }: { plans: Plan[]; me: Me }) {
  const locale = useLocale(), t = account[locale].plans, router = useRouter(), money = (n: number) => price(n, 'uzs', locale);
  const [pick, setPick] = useState<Plan | null>(null), { busy, act } = useAct();
  const short = pick ? Math.max(0, pick.price - me.balance) : 0, fill = `/account/balance?need=${short}`;

  async function buy(plan: Plan) {
    const ok = await act(async () => {
      try { await api('/me/plan', { body: { code: plan.code } }); } catch (e) {
        // Balans boshqa oynada sarflangan bo'lishi mumkin: yetmagan summani to'ldirish sahifasiga olib boramiz.
        if (e instanceof ApiFail && e.status === 402) router.push(`${href(locale, '/account/balance')}?need=${plan.price - (await api<Me>('/me')).balance}`);
        throw e;
      }
    }, t.bought);
    if (ok) setPick(null);
  }
  return (
    <>
      <table className="w-full border-y text-left">
        <caption className="sr-only">{t.table}</caption>
        <thead className="text-sm text-ink-3">
          <tr className="border-b">
            <th scope="col" className={`${cell} font-normal`}>{t.plan}</th><th scope="col" className={`${cell} hidden font-normal md:table-cell`}>{t.price}</th>
            <th scope="col" className={`${cell} text-right font-normal`}>{t.limit}</th><th scope="col" className={`${cell} text-right font-normal`}>{t.vip}</th>
            <th scope="col" className={`${cell} hidden font-normal sm:table-cell`}>{t.phones}</th><td className="hidden sm:table-cell" />
          </tr>
        </thead>
        <tbody>
          <tr className="border-b">
            <th scope="row" className={`${cell} font-medium`}><span className="mr-2">{t.free}</span>{!me.plan && <Badge tone="ok">{t.current}</Badge>}<span className="block font-normal text-ink-2 md:hidden">{t.freePrice}</span></th>
            <td className={`${cell} hidden md:table-cell`}>{t.freePrice}</td><td className={`${cell} text-right`}>{FREE_LIMIT}</td><td className={`${cell} text-right`}>0</td><td className={`${cell} hidden text-ink-2 sm:table-cell`}>{t.hidden}</td><td className="hidden sm:table-cell" />
          </tr>
          {plans.map((p) => {
            const mine = me.plan?.code === p.code, verb = mine ? t.extend : t.buy, cost = p.days === 30 ? money(p.price) : `${money(p.price)} ${t.priceFor(p.days)}`;
            const action = <Button kind={mine ? 'primary' : 'secondary'} aria-label={t.buyNamed(verb, p.name[locale])} onClick={() => setPick(p)}>{verb}</Button>;
            return (
              <tr key={p.code} className="border-b last:border-b-0">
                <th scope="row" className={`${cell} font-medium`}>
                  <span className="mr-2">{p.name[locale]}</span>{mine && <Badge tone="ok">{t.current}</Badge>}
                  <span className="block font-normal text-ink-2 md:hidden">{money(p.price)} <span className="block text-sm text-ink-3">{t.priceFor(p.days)}</span></span>
                  {mine && <span className="block text-sm font-normal text-ink-3">{t.until(date(me.plan!.expiresAt, locale))}</span>}
                  {/* Telefonda oltita ustun sig'maydi: tugma nom ostida. */}
                  <span className="mt-2 block sm:hidden">{action}</span>
                </th>
                <td className={`${cell} hidden whitespace-nowrap md:table-cell`}>{cost}</td><td className={`${cell} text-right`}>{num(p.listingLimit)}</td><td className={`${cell} text-right`}>{num(p.vipCredits)}</td><td className={`${cell} hidden sm:table-cell`}>{t.open}</td>
                <td className={`${cell} hidden py-2.5 text-right sm:table-cell`}>{action}</td>
              </tr>
            );
          })}
        </tbody>
      </table>

      <Dialog open={!!pick} onClose={() => setPick(null)} title={pick ? t.confirm(pick.name[locale]) : ''}
        footer={pick && (short ? <ButtonLink href={fill} className="flex-1">{t.topUp}</ButtonLink> : <Button busy={busy} onClick={() => buy(pick)} className="flex-1">{t.pay(money(pick.price))}</Button>)}>
        {pick && (
          <div className="grid gap-3 text-ink-2">
            <p>{t.text(money(pick.price), pick.days)} {t.have(money(me.balance))}</p>
            {short > 0 && <p className="font-medium text-err">{t.short(money(short))}</p>}
            {me.plan && <p>{me.plan.code === pick.code ? t.stack : t.replace(me.plan.name[locale])}</p>}
            {me.role === 'user' && <p>{t.role}</p>}
          </div>
        )}
      </Dialog>
    </>
  );
}

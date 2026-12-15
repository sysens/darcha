import type { LedgerEntry, Page, Plan, PromoProduct } from '@shared';
import { promoOf } from '@/components/account/logic';
import { type AccountProps, enter, pageOf, titled } from '@/components/account/page';
import { TopUp } from '@/components/account/top-up';
import { Link } from '@/components/link';
import { Empty, PageHead, Pagination } from '@/components/ui/misc';
import { date, num, price } from '@/lib/format';
import { papi, sapi } from '@/lib/server';

const PATH = '/account/balance';
export const generateMetadata = titled((t) => t.balance);

export default async function Balance({ params, searchParams }: AccountProps) {
  const { locale, me, t } = await enter(params, PATH), b = t.balance, sp = await searchParams;
  const [ledger, providers, prices] = await Promise.all([
    sapi<Page<LedgerEntry>>(`/me/ledger?page=${pageOf(sp.page)}`), sapi<string[]>('/payments/providers'), papi<{ promos: PromoProduct[]; plans: Plan[] }>('/prices'),
  ]);
  /** Daftardagi texnik izoh ("vip #12", "pro") o'rniga tushunarli sabab. */
  const reason = (e: LedgerEntry) => {
    const promo = e.kind === 'promo' && promoOf(e.note), plan = e.kind === 'plan' && prices.plans.find((p) => p.code === e.note);
    if (promo) return <Link href={`/listing/${promo.id}`} className="hover:text-anor-ink">{b.promoFor(b.promo[promo.promo], promo.id)}</Link>;
    return plan ? b.planNamed(plan.name[locale]) : b.kind[e.kind];
  };
  return (
    <>
      <PageHead title={t.nav.balance} lead={b.lead} />
      <p className="text-ink-2">{b.now}<span className="block font-display text-2xl font-semibold text-ink">{price(me.balance, 'uzs', locale)}</span></p>
      <section className="mt-10 max-w-xl">
        <h2 className="mb-4 text-2xl">{b.topUp}</h2>
        <TopUp providers={providers} need={typeof sp.need === 'string' ? sp.need : undefined} />
      </section>
      <section className="mt-12">
        <h2 className="mb-4 text-2xl">{b.history}</h2>
        {ledger.items.length ? (
          <ul className="border-t">
            {ledger.items.map((e) => (
              <li key={e.id} className="flex items-baseline justify-between gap-6 border-b py-3.5">
                <span className="min-w-0 break-words"><span className="block font-medium">{reason(e)}</span><span className="text-sm text-ink-3"><time dateTime={e.createdAt}>{date(e.createdAt, locale)}</time>{e.kind === 'adjust' && e.note && <span className="block">{e.note}</span>}</span></span>
                <span className={`shrink-0 font-medium ${e.amount > 0 ? 'text-ok-ink' : ''}`}>{e.amount > 0 ? '+' : '−'}{num(Math.abs(e.amount))}</span>
              </li>
            ))}
          </ul>
        ) : <Empty title={b.empty} hint={b.emptyHint} />}
        <Pagination {...ledger} locale={locale} to={(n) => `${PATH}?page=${n}`} />
      </section>
    </>
  );
}

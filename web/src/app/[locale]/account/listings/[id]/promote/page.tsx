import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { Listing, Plan, PromoProduct } from '@shared';
import { enter } from '@/components/account/page';
import { PromoList } from '@/components/sell/promo-list';
import { ButtonLink } from '@/components/ui/button';
import { Empty, PageHead } from '@/components/ui/misc';
import { isLocale } from '@/i18n';
import { sell } from '@/i18n/sell';
import { date, price } from '@/lib/format';
import { papi, sapi } from '@/lib/server';

type Props = { params: Promise<{ locale: string; id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return isLocale(locale) ? { title: sell[locale].promo.title, robots: { index: false } } : {};
}

export default async function PromotePage({ params }: Props) {
  const { id } = await params;
  if (!/^\d{1,15}$/.test(id)) notFound();
  const { locale, me } = await enter(params, `/account/listings/${id}/promote`), t = sell[locale].promo;
  const [l, prices] = await Promise.all([sapi<Listing>(`/listings/${id}`), papi<{ promos: PromoProduct[]; plans: Plan[] }>('/prices')]);
  if (l.seller.id !== me.id) notFound();
  const back = <ButtonLink href="/account/listings" kind="ghost" className="-ml-4">{t.back}</ButtonLink>;
  if (l.status !== 'active') return <><PageHead title={t.title} lead={l.title} /><Empty title={t.off} hint={t.offHint}><ButtonLink href="/account/listings">{t.back}</ButtonLink></Empty></>;
  return (
    <>
      <PageHead title={t.title} lead={l.title}><p className="flex flex-wrap items-center gap-x-4 gap-y-1"><span className="font-medium">{t.balance(price(me.balance, 'uzs', locale))}</span><ButtonLink href="/account/balance" kind="secondary">{t.topUp}</ButtonLink></p></PageHead>
      <PromoList id={l.id} promos={prices.promos} balance={me.balance} credit={!!me.plan?.vipCredits} active={{ ...(l.vip && l.vipUntil && { vip: date(l.vipUntil, locale) }), ...(l.top && l.topUntil && { top: date(l.topUntil, locale) }) }} />
      <div className="mt-6">{back}</div>
    </>
  );
}

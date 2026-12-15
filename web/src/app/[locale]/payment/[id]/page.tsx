import type { Metadata } from 'next';
import { type AccountProps, enter, idOf } from '@/components/account/page';
import { type Payment, PaymentStatus } from '@/components/account/payment-status';
import { isLocale } from '@/i18n';
import { account } from '@/i18n/account';
import { sapi } from '@/lib/server';

type Props = AccountProps<{ id: string }>;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return isLocale(locale) ? { title: account[locale].payment.title, robots: { index: false } } : {};
}

/** Payme/Click shu yerga qaytaradi. ?test=1 — lokal sinov to'lovi. */
export default async function PaymentPage({ params, searchParams }: Props) {
  const id = idOf((await params).id), test = (await searchParams).test === '1';
  await enter(params, `/payment/${id}${test ? '?test=1' : ''}`);
  const payment = await sapi<Payment>(`/payments/${id}`);
  return <PaymentStatus initial={payment} test={test && payment.provider === 'test'} />;
}

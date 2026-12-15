import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { Listing } from '@shared';
import { enter } from '@/components/account/page';
import { ListingForm } from '@/components/sell/listing-form';
import { PageHead } from '@/components/ui/misc';
import { isLocale } from '@/i18n';
import { sell } from '@/i18n/sell';
import { sapi } from '@/lib/server';

type Props = { params: Promise<{ locale: string; id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return isLocale(locale) ? { title: sell[locale].edit.title, robots: { index: false } } : {};
}

export default async function EditPage({ params }: Props) {
  const { id } = await params;
  if (!/^\d{1,15}$/.test(id)) notFound();
  const { locale, me } = await enter(params, `/account/listings/${id}/edit`), t = sell[locale].edit;
  const l = await sapi<Listing>(`/listings/${id}`);
  if (l.seller.id !== me.id) notFound();
  return (
    <>
      <PageHead title={t.title} lead={t.lead[l.status]} />
      {l.status === 'rejected' && l.rejectReason && <p className="mb-8 break-words rounded-control bg-err-soft px-4 py-3"><b className="font-medium text-err">{t.reason}:</b> {l.rejectReason}</p>}
      <ListingForm me={{ id: me.id, phone: me.phone, role: me.role }} listing={l} />
    </>
  );
}

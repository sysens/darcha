import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ListingForm } from '@/components/sell/listing-form';
import { PageHead } from '@/components/ui/misc';
import { isLocale } from '@/i18n';
import { sell } from '@/i18n/sell';
import { requireMe } from '@/lib/server';

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return isLocale(locale) ? { title: sell[locale].post.title, description: sell[locale].post.lead } : {};
}

export default async function PostPage({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const { id, phone, role } = await requireMe(locale, '/post'), t = sell[locale].post;
  return <div className="wrap py-8 md:py-12"><div className="mx-auto max-w-5xl"><PageHead title={t.title} lead={t.lead} /><ListingForm me={{ id, phone, role }} /></div></div>;
}

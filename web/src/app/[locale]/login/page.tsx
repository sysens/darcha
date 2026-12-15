import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { Evening } from '@/components/auth/evening';
import { LoginForm } from '@/components/auth/login-form';
import { nextPath } from '@/components/auth/next-path';
import { href, isLocale } from '@/i18n';
import { auth } from '@/i18n/auth';
import { getMe } from '@/lib/server';

type Props = { params: Promise<{ locale: string }>; searchParams: Promise<{ next?: string | string[] }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return isLocale(locale) ? { title: auth[locale].meta, robots: { index: false } } : {};
}

export default async function LoginPage({ params, searchParams }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const next = nextPath((await searchParams).next), to = /^\/(ru|en)(?=[/?#]|$)/.test(next) ? next : href(locale, next);
  const me = await getMe();
  if (me?.name) redirect(to);
  return (
    <div className="wrap grid items-center gap-x-12 py-10 md:min-h-[min(46rem,calc(100dvh-4rem))] md:grid-cols-2 lg:gap-x-24">
      <div className="mx-auto w-full max-w-md"><LoginForm to={to} start={me ? 'name' : 'phone'} /></div>
      <Evening className="hidden h-[34rem] w-full rounded-frame md:block lg:h-[38rem]" />
    </div>
  );
}

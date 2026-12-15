'use client';
import NextLink from 'next/link';
import { useParams } from 'next/navigation';
import type { ComponentProps } from 'react';
import { href as withLocale, isLocale, type Locale } from '@/i18n';

export function useLocale(): Locale {
  const l = useParams<{ locale?: string }>().locale ?? 'uz';
  return isLocale(l) ? l : 'uz';
}
/** Ichki havola: joriy til prefiksini o'zi qo'shadi. */
export function Link({ href, ...p }: Omit<ComponentProps<typeof NextLink>, 'href'> & { href: string }) {
  const locale = useLocale();
  return <NextLink href={href.startsWith('/') ? withLocale(locale, href) : href} {...p} />;
}

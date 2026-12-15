import 'server-only';
import { cache } from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { Conversation } from '@shared';
import { isLocale, type Locale } from '@/i18n';
import { account } from '@/i18n/account';
import { common } from '@/i18n/common';
import { requireMe, sapi } from '@/lib/server';

export interface AccountProps<P = object> { params: Promise<{ locale: string } & P>; searchParams: Promise<Record<string, string | string[] | undefined>> }

/** Har bir kabinet sahifasining boshi: til, lug'at va kirgan odam (kirmagan bo'lsa, login'ga va keyin shu yerga qaytadi). */
export async function enter(params: Promise<{ locale: string }>, path: string) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return { locale, t: account[locale], me: await requireMe(locale, path) };
}

/** `export const generateMetadata = titled((t) => t.balance)`; n — umumiy menyu so'zlari. */
export const titled = (pick: (t: (typeof account)[Locale]['nav'], n: (typeof common)[Locale]['nav']) => string) =>
  async ({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> => {
    const { locale } = await params;
    return isLocale(locale) ? { title: pick(account[locale].nav, common[locale].nav), robots: { index: false } } : {};
  };

export const pageOf = (v: string | string[] | undefined) => Math.min(Math.max(Math.trunc(Number(v)) || 1, 1), 1000);

/** Manzildagi raqam. `/messages/abc` kabi manzil — 404, server xatosi emas. */
export const idOf = (v: string) => (/^[1-9]\d{0,15}$/.test(v) ? Number(v) : notFound());

/** Qobiq (ro'yxat) va suhbat sahifasi bitta so'rovda bir marta oladi. */
export const getConversations = cache(() => sapi<Conversation[]>('/conversations'));

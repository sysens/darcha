import 'server-only';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import type { AdminStats, Page } from '@shared';
import { isLocale } from '@/i18n';
import { admin } from '@/i18n/admin';
import { requireMe, sapi } from '@/lib/server';
import { link, type Query } from './logic';

type Params = Promise<{ locale: string }>;
type Search = Promise<Record<string, string | string[] | undefined>>;
export type ListProps = { params: Params; searchParams: Search };
export type IdProps = { params: Promise<{ locale: string; id: string }> };

/** Har bir admin sahifasi shundan boshlanadi: kirmagan — login'ga, admin bo'lmagan — 404. */
export async function requireAdmin(params: Params, path: string) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  if ((await requireMe(locale, path)).role !== 'admin') notFound();
  return locale;
}
export const titled = (key: Exclude<keyof (typeof admin)['uz']['nav'], 'label' | 'waiting'>) => async ({ params }: { params: Params }): Promise<Metadata> => {
  const { locale } = await params;
  return isLocale(locale) ? { title: admin[locale].nav[key] } : {};
};
export const numericId = (s: string): number => (/^\d{1,15}$/.test(s) ? Number(s) : notFound());

export const getStats = cache(() => sapi<AdminStats>('/admin/stats'));

/** URL → filtrlar. Ro'yxatda yo'q qiymat o'rniga birinchisi olinadi. */
export async function readQuery<K extends string>(search: Search, lists: Record<K, readonly string[]>) {
  const sp = await search, one = (k: string) => [sp[k]].flat()[0];
  const picked = Object.fromEntries(Object.entries<readonly string[]>(lists).map(([k, list]) => [k, list.includes(one(k) ?? '') ? one(k) : list[0]])) as Record<K, string>;
  return { ...picked, q: one('q')?.trim().slice(0, 100) || undefined, page: Math.min(Math.max(Math.trunc(Number(one('page'))) || 1, 1), 1000) };
}
export const fetchList = <T>(path: string, query: Query) =>
  sapi<Page<T>>(link(path, Object.fromEntries(Object.entries(query).filter(([k, v]) => k === 'q' || v !== 'all'))));

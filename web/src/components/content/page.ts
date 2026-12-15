import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { href, isLocale, type Locale } from '@/i18n';

export type Params<T = object> = Promise<{ locale: string } & T>;
export type Search = Promise<Record<string, string | string[] | undefined>>;

export async function localeOf(params: Params): Promise<Locale> {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return locale;
}

/** Bitta sahifaning uch tildagi manzili: canonical va hreflang. */
export const alternates = (locale: Locale, path: string) =>
  ({ canonical: href(locale, path), languages: { uz: path, ru: href('ru', path), en: href('en', path), 'x-default': path } });

export const pageMeta = (locale: Locale, path: string, t: { title: string; description: string }): Metadata =>
  ({ title: t.title, description: t.description, alternates: alternates(locale, path) });

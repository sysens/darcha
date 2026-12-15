import 'server-only';
import { cache } from 'react';
import { headers } from 'next/headers';
import { notFound, redirect } from 'next/navigation';
import type { Locale, Me, Region } from '@shared';
import { href } from '@/i18n';
import { ApiFail, request } from './api';

const base = process.env.API_URL ?? 'http://localhost:4000';

/** Server komponentidan, foydalanuvchi cookie'si bilan. 404 → Next'ning notFound() sahifasi. */
export async function sapi<T>(path: string): Promise<T> {
  const h = await headers();
  try {
    return await request<T>(`${base}/api${path}`, { cache: 'no-store', headers: { cookie: h.get('cookie') ?? '', 'x-forwarded-for': h.get('x-forwarded-for') ?? '127.0.0.1', 'user-agent': h.get('user-agent') ?? '' } });
  } catch (e) {
    if (e instanceof ApiFail && e.status === 404) notFound();
    throw e;
  }
}

/** Hammaga bir xil, kam o'zgaradigan ma'lumot (keshlanadi, cookie yuborilmaydi). */
export const papi = <T>(path: string, revalidate = 300) => request<T>(`${base}/api${path}`, { next: { revalidate } });

export const getMe = cache(async (): Promise<Me | null> => {
  if (!(await headers()).get('cookie')?.includes('darcha_sid=')) return null;
  try { return await sapi<Me>('/me'); } catch (e) { if (e instanceof ApiFail && e.status === 401) return null; throw e; }
});
export async function requireMe(locale: Locale, next: string): Promise<Me> {
  return (await getMe()) ?? redirect(`${href(locale, '/login')}?next=${encodeURIComponent(next)}`);
}
export const getGeo = cache(() => papi<Region[]>('/geo', 3600));

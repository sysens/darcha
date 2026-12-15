'use client';
import { useRouter } from 'next/navigation';
import { href } from '@/i18n';
import { useLocale } from '../link';

/** Mehmonni kirish sahifasiga yuboradi; kirgach shu sahifaga qaytadi. */
export function useLogin() {
  const router = useRouter(), locale = useLocale();
  return () => router.push(`${href(locale, '/login')}?next=${encodeURIComponent(location.pathname + location.search)}`);
}

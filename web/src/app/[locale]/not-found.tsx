'use client';
import { useLocale } from '@/components/link';
import { ButtonLink } from '@/components/ui/button';
import { Empty } from '@/components/ui/misc';
import { common } from '@/i18n/common';

export default function NotFound() {
  const t = common[useLocale()].error;
  return <div className="wrap py-16"><Empty page title={t.notFound} hint={t.notFoundHint}><ButtonLink href="/search">{t.toSearch}</ButtonLink></Empty></div>;
}

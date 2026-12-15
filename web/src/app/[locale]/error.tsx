'use client';
import { useEffect } from 'react';
import { useLocale } from '@/components/link';
import { Button } from '@/components/ui/button';
import { Empty } from '@/components/ui/misc';
import { common } from '@/i18n/common';

export default function ErrorPage({ error, retry }: { error: Error; retry: () => void }) {
  const t = common[useLocale()];
  useEffect(() => console.error(error), [error]);
  return <div className="wrap py-16"><Empty page title={t.error.title} hint={t.error.generic}><Button onClick={() => retry()}>{t.action.retry}</Button></Empty></div>;
}

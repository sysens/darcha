'use client';
import { useSelectedLayoutSegment } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { admin } from '@/i18n/admin';
import { num } from '@/lib/format';
import { Link, useLocale } from '../link';

const SECTIONS = ['listings', 'reports', 'verifications', 'leads', 'users', 'articles'] as const;

export function AdminNav({ waiting }: { waiting: Partial<Record<(typeof SECTIONS)[number], number>> }) {
  const t = admin[useLocale()].nav, here = useSelectedLayoutSegment(), list = useRef<HTMLUListElement>(null);
  // Telefonda menyu yonga suriladi: ochiq bo'lim ko'rinib tursin.
  useEffect(() => { const ul = list.current!; ul.scrollLeft = (ul.querySelector<HTMLElement>('[aria-current]')?.offsetLeft ?? 0) - 48; }, [here]);
  const item = (to: string, label: string, on: boolean, n = 0) => (
    <li key={to} className="shrink-0">
      <Link href={to} aria-current={on ? 'page' : undefined} className={`flex min-h-11 items-center justify-between gap-2 rounded-control px-3 font-medium transition-colors duration-150 focus-visible:-outline-offset-2 ${on ? 'bg-anor-soft text-anor-ink' : 'text-ink-2 hover:bg-sunken hover:text-ink'}`}>
        {label}{n > 0 && <span className={`rounded-badge px-1.5 text-sm text-anor-ink ${on ? 'bg-surface' : 'bg-anor-soft'}`}>{num(n)}<span className="sr-only"> {t.waiting}</span></span>}
      </Link>
    </li>
  );
  return (
    <nav aria-label={t.label} className="min-w-0 lg:sticky lg:top-24 lg:self-start">
      <ul ref={list} className="relative -mx-4 flex gap-1 overflow-x-auto px-4 pb-1 md:-mx-3 md:px-0 lg:grid">
        {item('/admin', t.overview, here === null)}
        {SECTIONS.map((s) => item(`/admin/${s}`, t[s], here === s, waiting[s]))}
      </ul>
    </nav>
  );
}

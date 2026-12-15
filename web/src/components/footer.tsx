import { Suspense } from 'react';
import type { Locale } from '@/i18n';
import { common } from '@/i18n/common';
import { LanguageLinks } from './header';
import { Link } from './link';
import { Logo } from './logo';

export function Footer({ locale }: { locale: Locale }) {
  const t = common[locale], n = t.nav;
  const cols = [[['/search?deal=sale', n.buy], ['/search?deal=rent', n.rent], ['/search?deal=daily', n.daily], ['/agents', n.agents]], [['/mortgage', n.mortgage], ['/consultation', n.consultation], ['/news', n.news], ['/supporters', n.supporters]], [['/help', n.help], ['/partners', n.partners], ['/app', n.app], ['/terms', n.terms]]];
  return (
    <footer className="mt-20 border-t pb-24 md:pb-10">
      <div className="wrap grid gap-10 py-12 md:grid-cols-[1.4fr_2fr]">
        <div className="grid content-start gap-3"><Logo /><p className="max-w-xs text-ink-2">{t.tagline}</p></div>
        <nav className="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-3">{cols.map((c, i) => <ul key={i} className="grid content-start gap-2.5 last:col-span-2 last:grid-cols-2 last:gap-x-6 sm:last:col-span-1 sm:last:grid-cols-1">{c.map(([to, label]) => <li key={to}><Link href={to!} className="text-ink-2 hover:text-anor-ink">{label}</Link></li>)}</ul>)}</nav>
      </div>
      <div className="wrap flex flex-wrap items-center justify-between gap-4"><p className="text-sm text-ink-3">© {new Date().getFullYear()} Darcha</p><Suspense><LanguageLinks /></Suspense></div>
    </footer>
  );
}

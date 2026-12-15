'use client';
import { Bell, Heart, LogIn, Menu, MessageCircle, Moon, Plus, Search, Sun, UserRound } from 'lucide-react';
import NextLink from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { LOCALES, href } from '@/i18n';
import { common } from '@/i18n/common';
import { Link, useLocale } from './link';
import { Logo } from './logo';
import { useMe, useUnread } from './providers';
import { ButtonLink, IconButton } from './ui/button';
import { Dialog } from './ui/dialog';
import { Avatar } from './ui/misc';

const icon = { size: 20, strokeWidth: 1.75 } as const;
const round = 'relative grid size-11 shrink-0 place-items-center rounded-control text-ink-2 transition-colors duration-150 hover:bg-sunken hover:text-ink';
const Dot = ({ n }: { n: number }) => n > 0 && <span className="absolute right-1 top-1 grid h-4.5 min-w-4.5 place-items-center rounded-full bg-anor px-1 text-xs font-semibold text-on-anor">{n > 99 ? '99+' : n}</span>;

function ThemeButton({ initial }: { initial: string }) {
  const [theme, set] = useState(initial), t = common[useLocale()].theme, next = theme === 'dark' ? 'light' : 'dark';
  return <IconButton label={next === 'dark' ? t.toDark : t.toLight} onClick={() => { document.documentElement.dataset.theme = next; document.cookie = `theme=${next};path=/;max-age=31536000;samesite=lax`; set(next); }}>{theme === 'dark' ? <Sun {...icon} /> : <Moon {...icon} />}</IconButton>;
}

/** Joriy sahifaning o'zini boshqa tilda ochadi (filtrlar saqlanadi). */
export function LanguageLinks({ className = '' }: { className?: string }) {
  const locale = useLocale(), path = usePathname(), q = useSearchParams().toString();
  const bare = path.replace(/^\/(uz|ru|en)(?=\/|$)/, '') || '/';
  return (
    <nav aria-label={common[locale].language} className={`flex gap-1 ${className}`}>
      {LOCALES.map((l) => <NextLink key={l} href={href(l, bare) + (q && `?${q}`)} hrefLang={l} aria-current={l === locale ? 'true' : undefined} className={`rounded-control px-3 py-2 text-sm font-medium ${l === locale ? 'bg-sunken text-ink' : 'text-ink-3 hover:text-ink'}`}>{{ uz: "O'zbekcha", ru: 'Русский', en: 'English' }[l]}</NextLink>)}
    </nav>
  );
}

export function Header({ theme }: { theme: string }) {
  const [open, setOpen] = useState(false);
  const locale = useLocale(), t = common[locale].nav, me = useMe(), unread = useUnread(), path = usePathname(), deal = useSearchParams().get('deal');
  const main = [{ to: '/search?deal=sale', label: t.buy, on: deal === 'sale' }, { to: '/search?deal=rent', label: t.rent, on: deal === 'rent' }, { to: '/search?deal=daily', label: t.daily, on: deal === 'daily' },
    { to: '/mortgage', label: t.mortgage, on: path.endsWith('/mortgage') }, { to: '/agents', label: t.agents, on: path.includes('/agents') }];
  const more = [...main, { to: '/search?view=map', label: t.map }, { to: '/consultation', label: t.consultation }, { to: '/news', label: t.news }, { to: '/help', label: t.help }];
  return (
    <header className="sticky top-0 z-30 border-b bg-bg">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-control focus:bg-ink focus:px-4 focus:py-2 focus:text-bg">{t.skip}</a>
      <div className="wrap flex h-16 items-center gap-2">
        <Link href="/" aria-label="Darcha" className="mr-4 rounded-control"><Logo /></Link>
        <nav className="hidden flex-1 gap-1 xl:flex">{main.map((x) => <Link key={x.to} href={x.to} aria-current={x.on ? 'page' : undefined} className={`rounded-control px-3 py-2 font-medium transition-colors duration-150 hover:bg-sunken ${x.on ? 'text-anor-ink' : 'text-ink-2'}`}>{x.label}</Link>)}</nav>
        <div className="ml-auto flex items-center gap-0.5">
          <Link href="/search" aria-label={t.search} className={`${round} hidden sm:grid`}><Search {...icon} /></Link>
          <span className="hidden md:contents"><ThemeButton initial={theme} /></span>
          {me && <>
            <Link href="/account/favorites" aria-label={t.favorites} className={`${round} hidden md:grid`}><Heart {...icon} /></Link>
            <Link href="/account/messages" aria-label={t.messages} className={`${round} hidden md:grid`}><MessageCircle {...icon} /><Dot n={unread.messages} /></Link>
            <Link href="/account/notifications" aria-label={t.notifications} className={round}><Bell {...icon} /><Dot n={unread.notifications} /></Link>
            <Link href="/account" aria-label={t.account} className={`${round} hidden md:grid`}><Avatar src={me.avatar} name={me.name ?? me.phone.slice(-2)} size={32} /></Link>
          </>}
          {!me && <ButtonLink href="/login" kind="ghost" className="max-md:hidden"><LogIn {...icon} />{t.login}</ButtonLink>}
          <ButtonLink href="/post" className="ml-2 max-md:hidden"><Plus {...icon} />{t.post}</ButtonLink>
          <IconButton label={t.menu} onClick={() => setOpen(true)} className="xl:hidden"><Menu {...icon} /></IconButton>
        </div>
      </div>
      <Dialog side open={open} onClose={() => setOpen(false)} title={t.menu}>
        <nav className="grid" onClick={(e) => (e.target as HTMLElement).closest('a') && setOpen(false)}>
          {more.map((x) => <Link key={x.to} href={x.to} className="border-b py-3.5 text-lg">{x.label}</Link>)}
          <div className="mt-6 flex items-center justify-between"><LanguageLinks className="-ml-3" /><ThemeButton initial={theme} /></div>
        </nav>
      </Dialog>
    </header>
  );
}

export function MobileNav() {
  const t = common[useLocale()].nav, me = useMe(), unread = useUnread(), path = usePathname().replace(/^\/(uz|ru|en)(?=\/|$)/, '') || '/';
  const items = [{ to: '/search', label: t.search, I: Search }, { to: '/account/favorites', label: t.favoritesShort, I: Heart }, { to: '/post', label: t.post, I: Plus, main: true }, { to: '/account/messages', label: t.messages, I: MessageCircle, n: unread.messages }, { to: me ? '/account' : '/login', label: me ? t.account : t.login, I: UserRound }];
  return (
    <nav aria-label={t.menu} className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t bg-surface pb-[env(safe-area-inset-bottom)] md:hidden">
      {items.map(({ to, label, I, main, n }) => {
        const on = path === to;
        return <Link key={to} href={to} aria-current={on ? 'page' : undefined} className={`relative grid min-h-14 content-center justify-items-center gap-0.5 text-xs ${on ? 'text-anor-ink' : 'text-ink-2'}`}><span className={main ? 'rounded-control bg-anor p-1.5 text-on-anor' : 'p-0.5'}><I {...icon} /></span><span className="max-w-full truncate px-0.5 tracking-tight">{label}</span>{!!n && <span className="absolute left-1/2 top-1.5 ml-2 size-2.5 rounded-full bg-anor" />}</Link>;
      })}
    </nav>
  );
}

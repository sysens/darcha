'use client';
import { Collapsible } from '@animate-ui/react/primitives/base-ui/collapsible';
import { BadgeCheck, Bell, Bookmark, Building2, ChevronDown, Contact, Heart, Inbox, Layers, ListChecks, LogOut, type LucideIcon, MessageCircle, Settings2, ShieldCheck, UserRound, UserRoundSearch, Wallet } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { href } from '@/i18n';
import { account } from '@/i18n/account';
import { common } from '@/i18n/common';
import { api } from '@/lib/api';
import { Link, useLocale } from '../link';
import { useMe, useUnread } from '../providers';
import { useToast } from '../ui/toast';

const icon = { size: 20, strokeWidth: 1.75, 'aria-hidden': true } as const;
const line = 'flex min-h-11 w-full items-center gap-3 rounded-control px-3 text-left transition-colors duration-150';
interface Item { to: string; label: string; I: LucideIcon; n?: number }

export function AccountNav() {
  const me = useMe(), unread = useUnread(), locale = useLocale(), toast = useToast(), t = account[locale].nav, c = common[locale].nav;
  const path = usePathname().replace(/^\/(uz|ru|en)(?=\/|$)/, '') || '/';
  const [leaving, setLeaving] = useState(false);
  if (!me) return null;

  const groups: { title?: string; items: Item[] }[] = [
    { items: [{ to: '/account', label: t.overview, I: ListChecks }] },
    { title: t.groups.talk, items: [{ to: '/account/messages', label: c.messages, I: MessageCircle, n: unread.messages }, { to: '/account/notifications', label: c.notifications, I: Bell, n: unread.notifications }] },
    { title: t.groups.find, items: [{ to: '/account/favorites', label: c.favorites, I: Heart }, { to: '/account/searches', label: t.searches, I: Bookmark }] },
    { title: t.groups.sell, items: [{ to: '/account/listings', label: t.listings, I: Building2 }, { to: '/account/interested', label: t.interested, I: UserRoundSearch }] },
    ...(me.role === 'user' ? [] : [{ title: t.groups.work, items: [{ to: '/account/clients', label: t.clients, I: Contact }, { to: '/account/leads', label: t.leads, I: Inbox }] }]),
    { title: t.groups.money, items: [{ to: '/account/balance', label: t.balance, I: Wallet }, { to: '/account/plans', label: t.plans, I: Layers }] },
    { title: t.groups.me, items: [{ to: '/account/profile', label: t.profile, I: UserRound }, { to: '/account/verify', label: t.verify, I: BadgeCheck }, { to: '/account/security', label: t.security, I: ShieldCheck },
      ...(me.role === 'admin' ? [{ to: '/admin', label: c.admin, I: Settings2 }] : [])] },
  ];
  const on = (to: string) => path === to || (to !== '/account' && path.startsWith(`${to}/`));

  async function logout() {
    setLeaving(true);
    // To'liq qayta yuklash: jonli oqim va xotiradagi shaxsiy sahifalar ham yopiladi.
    try { await api('/auth/logout', { method: 'POST' }); location.assign(href(locale, '/')); } catch (e) { setLeaving(false); toast.fail(e); }
  }

  const list = (
    <>
      {groups.map((g, i) => (
        <div key={i}>
          {g.title && <p className="mb-1 px-3 text-sm text-ink-3">{g.title}</p>}
          <ul>{g.items.map(({ to, label, I, n }) => (
            <li key={to}><Link href={to} aria-current={on(to) ? 'page' : undefined} className={`${line} ${on(to) ? 'bg-anor-soft font-medium text-anor-ink' : 'text-ink-2 hover:bg-soft hover:text-ink'}`}>
              <I {...icon} /><span className="flex-1">{label}</span>{!!n && <span className="rounded-full bg-anor px-2 text-sm font-semibold text-on-anor">{n > 99 ? '99+' : n}</span>}
            </Link></li>
          ))}</ul>
        </div>
      ))}
      <button type="button" onClick={logout} disabled={leaving} className={`${line} text-ink-2 hover:bg-soft hover:text-ink disabled:opacity-50`}><LogOut {...icon} />{c.logout}</button>
    </>
  );
  return (
    <>
      <nav aria-label={t.label} className="hidden content-start gap-5 lg:grid">{list}</nav>
      {/* Telefonda ochiladigan menyu. Yozishma ochiq bo'lsa yashirinadi: joy xabarlarga kerak. key — boshqa sahifaga o'tganda yopiladi. */}
      <Collapsible.Root key={path} className={`rounded-control border bg-surface lg:hidden ${/^\/account\/messages\/\d/.test(path) ? 'hidden md:block' : ''}`}>
        <Collapsible.Trigger className="group flex min-h-11 w-full items-center gap-3 px-3 text-left font-medium">
          <span className="flex-1">{t.label}</span><ChevronDown {...icon} className="text-ink-3 transition-transform duration-150 group-data-panel-open:rotate-180" />
        </Collapsible.Trigger>
        <Collapsible.Panel><nav aria-label={t.label} className="grid gap-4 border-t p-2 pt-3">{list}</nav></Collapsible.Panel>
      </Collapsible.Root>
    </>
  );
}

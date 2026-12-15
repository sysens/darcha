'use client';
import { BadgeCheck, Bookmark, CalendarClock, CheckCheck, CircleCheck, CircleX, Inbox, type LucideIcon, Star, Wallet } from 'lucide-react';
import { useState } from 'react';
import type { LeadKind, Me, Notification } from '@shared';
import { account } from '@/i18n/account';
import { common } from '@/i18n/common';
import { api } from '@/lib/api';
import { price, when } from '@/lib/format';
import { Link, useLocale } from '../link';
import { useLive, useMe } from '../providers';
import { Button } from '../ui/button';
import { Badge, Empty, PageHead } from '../ui/misc';
import { useAct } from './use-act';

/** Hodisa ma'lumotidan gap, havola va ikonka. */
function describe({ type, data }: Notification, me: Me, locale: keyof typeof account): { text: string; to: string; I: LucideIcon } {
  const t = account[locale].notices, s = (k: string) => String(data[k] ?? ''), n = (k: string) => Number(data[k] ?? 0), mine = '/account/listings';
  switch (type) {
    case 'listing_approved': return { text: t.approved(s('title')), to: `/listing/${n('listingId')}`, I: CircleCheck };
    case 'listing_rejected': return { text: t.rejected(s('title'), s('reason')), to: `${mine}?status=rejected`, I: CircleX };
    case 'listing_expiring': return { text: t.expiring(s('title')), to: mine, I: CalendarClock };
    case 'listing_expired': return { text: t.expired(s('title')), to: `${mine}?status=archived`, I: CalendarClock };
    case 'saved_search': return { text: t.search(s('name'), n('count')), to: '/account/searches', I: Bookmark };
    case 'payment': return { text: t.payment(price(n('amount'), 'uzs', locale)), to: '/account/balance', I: Wallet };
    case 'review': return { text: t.review(s('author'), n('rating')), to: `/agents/${me.id}`, I: Star };
    case 'lead': return { text: t.lead(s('name'), t.kind[s('kind') as LeadKind] ?? ''), to: me.role === 'admin' ? '/admin/leads' : '/account/leads', I: Inbox };
    case 'verification': return { text: data.status === 'approved' ? t.verified : t.unverified(s('note')), to: '/account/verify', I: BadgeCheck };
  }
}

export function NoticeList({ initial }: { initial: Notification[] }) {
  const locale = useLocale(), t = account[locale].notices, c = common[locale], me = useMe();
  const [live, setLive] = useState<Notification[]>([]);
  const { busy, act } = useAct();
  useLive({ notification: (n) => setLive((l) => [n, ...l]) });
  const list = [...live.filter((n) => !initial.some((x) => x.id === n.id)), ...initial];
  if (!me) return null;
  return (
    <>
      <PageHead title={c.nav.notifications}>
        {list.some((n) => !n.readAt) && <Button kind="secondary" busy={busy} onClick={() => act(() => api('/notifications/read', { method: 'POST' }), t.done)}><CheckCheck size={20} strokeWidth={1.75} aria-hidden />{t.readAll}</Button>}
      </PageHead>
      {!list.length && <Empty title={t.empty} hint={t.emptyHint} />}
      {list.length > 0 && (
        <ul className="border-t" aria-live="polite">
          {list.map((n) => {
            const d = describe(n, me, locale);
            return (
              <li key={n.id} className="border-b">
                <Link href={d.to} className="group flex items-start gap-4 py-4">
                  <span className={`grid size-11 shrink-0 place-items-center rounded-control ${n.readAt ? 'bg-sunken text-ink-3' : 'bg-anor-soft text-anor-ink'}`}><d.I size={20} strokeWidth={1.75} aria-hidden /></span>
                  <span className="min-w-0 flex-1 break-words">
                    <span className={`block group-hover:text-anor-ink ${n.readAt ? 'text-ink-2' : 'font-medium'}`}>{d.text}</span>
                    <time dateTime={n.createdAt} className="text-sm text-ink-3">{when(n.createdAt, locale)}</time>
                  </span>
                  {!n.readAt && <Badge tone="anor">{t.fresh}</Badge>}
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}

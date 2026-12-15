import { Bell, CalendarClock, ChevronRight, CircleX, Hourglass, Layers, type LucideIcon, MessageCircle, UserRound } from 'lucide-react';
import { Suspense } from 'react';
import type { Listing, ListingCard, Me, Notification, Page } from '@shared';
import { type AccountProps, enter, titled } from '@/components/account/page';
import { Link } from '@/components/link';
import { ButtonLink } from '@/components/ui/button';
import { Empty, PageHead, Skeleton } from '@/components/ui/misc';
import type { Locale } from '@/i18n';
import { account } from '@/i18n/account';
import { common } from '@/i18n/common';
import { date, price } from '@/lib/format';
import { sapi } from '@/lib/server';

export const generateMetadata = titled((_, n) => n.account);

const SOON = 3 * 86_400_000; // API ham egasini uch kun qolganda ogohlantiradi
const tones = { bad: 'bg-err-soft text-err', act: 'bg-anor-soft text-anor-ink', calm: 'bg-sunken text-ink-2' };
interface Task { to: string; I: LucideIcon; title: string; hint?: string; tone: keyof typeof tones }

async function Attention({ me, locale }: { me: Me; locale: Locale }) {
  const t = account[locale].home, now = Date.now(), soon = (iso?: string | null) => !!iso && Date.parse(iso) - now < SOON;
  const [rejected, pending, notices] = await Promise.all([
    sapi<Page<ListingCard>>('/me/listings?status=rejected&limit=3'), sapi<Page<ListingCard>>('/me/listings?status=pending&limit=1'), sapi<Notification[]>('/notifications'),
  ]);
  // Ro'yxatdagi kartada muddat yo'q. Ogohlantirish kelgan e'lonlarning o'zini olamiz: egasi uzaytirib qo'ygan bo'lishi mumkin.
  const warned = [...new Set(notices.filter((n) => n.type === 'listing_expiring' && now - Date.parse(n.createdAt) < SOON).map((n) => Number(n.data.listingId)))];
  const expiring = (await Promise.all(warned.slice(0, 3).map((id) => sapi<Listing>(`/listings/${id}`).catch(() => null)))).filter((l) => l?.status === 'active' && soon(l.expiresAt));

  const mine = '/account/listings', more = rejected.total - rejected.items.length;
  const tasks: (Task | false | null)[] = [
    ...rejected.items.map((l): Task => ({ to: `${mine}/${l.id}/edit`, I: CircleX, tone: 'bad', title: t.rejected(l.title), hint: t.rejectedHint })),
    more > 0 && { to: `${mine}?status=rejected`, I: CircleX, tone: 'bad', title: t.rejectedMore(more) },
    ...expiring.map((l): Task => ({ to: mine, I: CalendarClock, tone: 'bad', title: t.expiring(l!.title), hint: t.expiringHint(date(l!.expiresAt!, locale)) })),
    me.plan && soon(me.plan.expiresAt) && { to: '/account/plans', I: Layers, tone: 'bad', title: t.planEnds, hint: t.planEndsHint(date(me.plan.expiresAt, locale)) },
    me.unreadMessages > 0 && { to: '/account/messages', I: MessageCircle, tone: 'act', title: t.unread(me.unreadMessages), hint: t.unreadHint },
    me.unreadNotifications > 0 && { to: '/account/notifications', I: Bell, tone: 'act', title: t.notices(me.unreadNotifications) },
    (!me.name || (me.role === 'agent' && !me.avatar)) && { to: '/account/profile', I: UserRound, tone: 'act', title: t.profile, hint: me.name ? t.profilePhoto : t.profileName },
    pending.total > 0 && { to: `${mine}?status=pending`, I: Hourglass, tone: 'calm', title: t.pending(pending.total), hint: t.pendingHint },
  ];
  const list = tasks.filter((x): x is Task => !!x);
  if (!list.length) return <Empty title={t.calm} hint={t.calmHint}><ButtonLink href="/search">{common[locale].error.toSearch}</ButtonLink><ButtonLink href="/post" kind="outline">{common[locale].nav.post}</ButtonLink></Empty>;
  return (
    <section>
      <h2 className="mb-4 text-2xl">{t.now}</h2>
      <ul className="border-t">
        {list.map((x, i) => (
          <li key={i} className="border-b">
            <Link href={x.to} className="group flex items-center gap-4 py-4">
              <span className={`grid size-11 shrink-0 place-items-center rounded-control ${tones[x.tone]}`}><x.I size={20} strokeWidth={1.75} aria-hidden /></span>
              <span className="min-w-0 flex-1 break-words"><b className="block font-medium group-hover:text-anor-ink">{x.title}</b>{x.hint && <span className="text-ink-2">{x.hint}</span>}</span>
              <ChevronRight size={20} strokeWidth={1.75} aria-hidden className="shrink-0 text-ink-3" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default async function AccountHome({ params }: AccountProps) {
  const { locale, me, t: { home: t } } = await enter(params, '/account');
  const rows = [
    { label: t.balance, value: price(me.balance, 'uzs', locale), to: '/account/balance', action: t.topUp },
    { label: t.plan, value: me.plan ? t.planIs(me.plan.name[locale], me.plan.listingLimit) : t.noPlan, note: me.plan && t.until(date(me.plan.expiresAt, locale)), to: '/account/plans', action: t.seePlans },
  ];
  return (
    <>
      <PageHead title={me.name ? t.hello(me.name) : common[locale].nav.account} />
      <Suspense fallback={<div className="grid gap-3"><Skeleton className="h-8 w-48" /><Skeleton className="h-16" /><Skeleton className="h-16" /></div>}><Attention me={me} locale={locale} /></Suspense>
      <section className="mt-12">
        <h2 className="mb-4 text-2xl">{t.state}</h2>
        <dl className="border-t">
          {rows.map((r) => (
            <div key={r.to} className="flex flex-wrap items-center gap-x-6 gap-y-2 border-b py-4">
              <dt className="w-20 text-ink-3">{r.label}</dt>
              <dd className="min-w-0 flex-1 basis-48"><span className="font-medium">{r.value}</span>{r.note && <span className="block text-sm text-ink-3">{r.note}</span>}</dd>
              <dd><ButtonLink href={r.to} kind="secondary">{r.action}</ButtonLink></dd>
            </div>
          ))}
        </dl>
      </section>
    </>
  );
}

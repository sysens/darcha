'use client';
import { ExternalLink } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { type ReactNode, useEffect, useState, useTransition } from 'react';
import type { Listing } from '@shared';
import { href } from '@/i18n';
import { admin } from '@/i18n/admin';
import { common } from '@/i18n/common';
import { thumb } from '@/lib/api';
import { num, price, when } from '@/lib/format';
import { Link, useLocale } from '../link';
import { useFacts } from '../listing-card';
import { usePlace } from '../providers';
import { Button } from '../ui/button';
import { Avatar, Badge, Rating } from '../ui/misc';
import { guessLocale, link } from './logic';
import { ReasonDialog, STATUS_TONE, useAct } from './shared';

function Row({ l }: { l: Listing }) {
  const locale = useLocale(), c = common[locale], facts = useFacts(l), place = usePlace(l.regionId, l.districtId);
  return (
    <li className="group relative grid grid-cols-[5.5rem_minmax(0,1fr)] items-center gap-x-4 gap-y-1 border-b py-3 md:grid-cols-[5.5rem_minmax(0,2.2fr)_minmax(0,1fr)_auto] md:gap-x-6">
      {l.photos[0] ? <img src={thumb(l.photos[0])} alt="" loading="lazy" className="aspect-[4/3] w-full rounded-pane object-cover max-md:self-start" /> : <span className="aspect-[4/3] rounded-pane bg-sunken max-md:self-start" />}
      <div className="min-w-0">
        <h2 className="truncate font-sans text-base font-medium tracking-normal"><Link href={`/admin/listings/${l.id}`} className="after:absolute after:inset-0 group-hover:text-anor-ink">{l.title}</Link></h2>
        <p className="font-medium">{price(l.price, l.currency, locale, l.deal)}</p>
        <p className="truncate text-sm text-ink-3">{[facts, place].filter(Boolean).join(', ')}</p>
      </div>
      <div className="min-w-0 max-md:col-start-2"><p className="truncate">{l.seller.name}</p><p className="text-sm text-ink-3">{when(l.createdAt, locale)}</p></div>
      <p className="max-md:col-start-2"><Badge tone={STATUS_TONE[l.status]}>{c.status[l.status]}</Badge></p>
    </li>
  );
}
export const ListingRows = ({ items }: { items: Listing[] }) => items.map((l) => <Row key={l.id} l={l} />);

const Fact = ({ name, children }: { name: string; children: ReactNode }) => <div className="flex justify-between gap-6 border-b py-2"><dt className="shrink-0 text-ink-2">{name}</dt><dd className="min-w-0 text-right font-medium wrap-anywhere">{children}</dd></div>;
const Key = ({ children }: { children: string }) => <kbd aria-hidden className="hidden font-sans text-sm font-normal opacity-75 lg:inline">{children}</kbd>;

/** Bitta e'lonni ko'rib chiqish. A — tasdiqlash, R — rad etish, N — keyingisi. */
export function Review({ l, nextId, waiting }: { l: Listing; nextId?: number; waiting: number }) {
  const locale = useLocale(), t = admin[locale].listing, c = common[locale], place = usePlace(l.regionId, l.districtId), router = useRouter();
  const { busy, act } = useAct(), [moving, move] = useTransition(), [rejecting, setRejecting] = useState(false), [problem, setProblem] = useState<string>();
  const still = busy || moving, queued = l.status === 'pending', canApprove = queued || l.status === 'rejected', canReject = queued || l.status === 'active';
  const go = () => move(() => router.push(href(locale, nextId ? `/admin/listings/${nextId}` : '/admin/listings')));
  // Navbatdan tashqarida (qidiruvdan) ochilgan e'londa qaror shu yerning o'zida ko'rinadi.
  const decided = () => { setRejecting(false); if (queued) go(); };
  /** Holat ziddiyati sababi o'qib bo'linguncha turadi: xabarcha tez yo'qoladi, sahifa esa yangi nusxaga almashib bo'lgan. */
  async function decide(run: ReturnType<typeof act>) {
    setProblem(undefined);
    const fail = await run, why = fail && (t.problems as Record<string, string>)[fail.code];
    setProblem(why);
    if (why) setRejecting(false);
    return fail;
  }
  const approve = () => void decide(act(`/admin/listings/${l.id}/approve`, { body: { updatedAt: l.updatedAt } }, t.approved, decided));
  const reject = (reason: string) => decide(act(`/admin/listings/${l.id}/reject`, { body: { reason } }, t.rejected, decided));

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (still || e.ctrlKey || e.metaKey || e.altKey || e.repeat || document.querySelector('dialog[open]')) return;
      if ((e.target as Element).closest?.('input, textarea, select, [contenteditable]')) return;
      // `code` — tugmaning o'rni: rus yoki kirill klaviaturasida ham ishlaydi.
      const run = e.code === 'KeyA' && canApprove ? approve : e.code === 'KeyR' && canReject ? () => setRejecting(true) : e.code === 'KeyN' && nextId ? go : null;
      if (run) { e.preventDefault(); run(); }
    }
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  });

  return (
    <>
      <header className="mb-5 grid gap-2">
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-ink-2"><Badge tone={STATUS_TONE[l.status]}>{c.status[l.status]}</Badge>{t.number(l.id)}</p>
        <h1 className="text-2xl wrap-anywhere md:text-3xl">{l.title}</h1>
        <p className="font-display text-xl font-semibold tracking-tight">{price(l.price, l.currency, locale, l.deal)}</p>
        {l.rejectReason && <p className="max-w-prose rounded-control bg-err-soft px-4 py-3 text-err"><b className="font-medium">{t.lastReason}:</b> {l.rejectReason}</p>}
      </header>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-x-10 gap-y-8 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <div className="grid content-start gap-8">
          {l.photos.length ? (
            <ul className="grid grid-cols-2 gap-[3px] sm:grid-cols-3" aria-label={t.photos(l.photos.length)}>
              {l.photos.map((p, i) => (
                <li key={p} className={i ? '' : 'col-span-2 sm:row-span-2'}>
                  <a href={p} target="_blank" rel="noreferrer" aria-label={t.photo(i + 1, l.photos.length)} className="block h-full"><img src={i ? thumb(p) : p} alt="" className="aspect-[4/3] size-full rounded-pane bg-sunken object-cover" /></a>
                </li>
              ))}
            </ul>
          ) : <p className="rounded-frame bg-sunken p-6 text-ink-2">{t.noPhotos}</p>}
          <section><h2 className="mb-2 text-xl">{t.description}</h2><p className="max-w-prose whitespace-pre-wrap wrap-anywhere">{l.description || t.noDescription}</p></section>
        </div>
        <div className="grid content-start gap-8">
          <section>
            <h2 className="mb-2 text-xl">{t.facts}</h2>
            <dl className="border-t">
              <Fact name={t.deal}>{c.deal[l.deal]}</Fact>
              <Fact name={t.type}>{c.type[l.type]}</Fact>
              <Fact name={t.price}>{price(l.price, l.currency, locale, l.deal)}</Fact>
              {!!l.area && <Fact name={t.area}>{String(l.area).replace('.', locale === 'en' ? '.' : ',')} m²</Fact>}
              {!!l.area && <Fact name={c.perM2}>{price(l.price / l.area, l.currency, locale)}</Fact>}
              {l.rooms != null && <Fact name={t.rooms}>{l.rooms ? num(l.rooms) : c.studio}</Fact>}
              {l.floor != null && <Fact name={t.floor}>{c.floorOf(l.floor, l.floors)}</Fact>}
              {l.condition && <Fact name={t.condition}>{c.condition[l.condition]}</Fact>}
              {l.amenities.length > 0 && <Fact name={t.amenities}>{l.amenities.map((a) => c.amenity[a]).join(', ')}</Fact>}
              <Fact name={t.mortgage}>{l.mortgage ? t.possible : t.no}</Fact>
              <Fact name={t.from}>{l.byOwner ? c.owner : c.agent}</Fact>
              <Fact name={t.place}>{[l.address, place].filter(Boolean).join(', ') || t.missing}</Fact>
              <Fact name={t.created}>{when(l.createdAt, locale)}</Fact>
              {l.expiresAt && <Fact name={t.expires}>{when(l.expiresAt, locale)}</Fact>}
              <Fact name={t.views}>{num(l.views)}</Fact>
            </dl>
          </section>
          <section>
            <h2 className="mb-3 text-xl">{t.seller}</h2>
            <div className="flex items-center gap-3"><Avatar src={l.seller.avatar} name={l.seller.name} /><div className="min-w-0"><p className="truncate font-medium">{l.seller.name}</p><p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-ink-2">{admin[locale].user.roles[l.seller.role]}{l.seller.verified && <Badge tone="ok">{c.verified}</Badge>}<Rating value={l.seller.rating} count={l.seller.reviewCount} /></p></div></div>
            <p className="mt-2 grid justify-items-start">{[[link('/admin/users', { q: l.seller.name }), t.account], [`/agents/${l.seller.id}`, t.profile]].map(([to, label]) => <Link key={to} href={to!} className="inline-flex min-h-11 items-center text-anor-ink underline decoration-line-strong underline-offset-4 hover:decoration-current">{label}</Link>)}</p>
          </section>
        </div>
      </div>
      <section aria-label={t.actions} className="sticky bottom-[calc(3.5rem+env(safe-area-inset-bottom))] z-10 mt-8 flex flex-wrap items-center gap-2 border-t bg-bg py-3 md:bottom-0">
        {problem && <p role="alert" className="w-full rounded-control bg-err-soft px-4 py-3 text-err">{problem}</p>}
        <p className="mr-auto flex flex-wrap items-center gap-x-4 text-sm text-ink-3 max-sm:hidden">{!queued && t.decided} {t.left(num(waiting))}<Link href={`/listing/${l.id}`} target="_blank" className="inline-flex min-h-11 items-center gap-1.5 hover:text-ink">{t.open}<ExternalLink size={20} strokeWidth={1.75} aria-hidden /></Link></p>
        {canApprove && <Button className="max-sm:px-3" onClick={approve} busy={still} disabled={still} aria-keyshortcuts="A">{t.approve}<Key>A</Key></Button>}
        {canReject && <Button kind="danger" className="max-sm:px-3" onClick={() => setRejecting(true)} disabled={still} aria-keyshortcuts="R">{t.reject}<Key>R</Key></Button>}
        {nextId && <Button kind="ghost" className="max-sm:px-3" onClick={go} disabled={still} aria-keyshortcuts="N">{t.next}<Key>N</Key></Button>}
      </section>
      <ReasonDialog open={rejecting} onClose={() => setRejecting(false)} title={t.rejectTitle} presets="listing" guess={guessLocale(`${l.title} ${l.description}`)} busy={busy} onSubmit={reject} />
    </>
  );
}

'use client';
import { useState } from 'react';
import { LEAD_STATUSES, type AdminReport, type Lead, type LeadStatus, type Verification } from '@shared';
import { admin } from '@/i18n/admin';
import { common } from '@/i18n/common';
import { phone, price, when } from '@/lib/format';
import { Link, useLocale } from '../link';
import { usePlace } from '../providers';
import { Button } from '../ui/button';
import { Select } from '../ui/field';
import { Badge, type Tone } from '../ui/misc';
import { guessLocale, link } from './logic';
import { Confirm, ReasonDialog, STATUS_TONE, useAct } from './shared';

const row = 'grid grid-cols-[minmax(0,1fr)] gap-x-8 gap-y-3 border-b py-4';
const title = 'font-sans text-base font-medium tracking-normal wrap-anywhere';
const textLink = 'text-anor-ink underline decoration-line-strong underline-offset-4 hover:decoration-current';

// ── Shikoyatlar ──
function ReportRow({ r }: { r: AdminReport }) {
  const locale = useLocale(), t = admin[locale].report, { busy, act } = useAct(), [archiving, setArchiving] = useState(false);
  const set = (status: AdminReport['status']) => act(`/admin/reports/${r.id}`, { method: 'PATCH', body: { status } }, admin[locale].list.changed);
  const archive = () => act(`/admin/reports/${r.id}`, { method: 'PATCH', body: { status: 'resolved', archiveListing: true } }, t.archived, () => setArchiving(false));
  return (
    <li className={`${row} lg:grid-cols-[minmax(0,1fr)_auto]`}>
      <div className="grid gap-1">
        <h2 className={title}>{t.reason[r.reason]}</h2>
        {r.body && <p className="max-w-prose whitespace-pre-wrap wrap-anywhere">{r.body}</p>}
        <p className="flex flex-wrap items-center gap-x-3"><Link href={`/admin/listings/${r.listing.id}`} className={`inline-flex min-h-11 items-center wrap-anywhere ${textLink}`}>{r.listing.title}</Link><Badge tone={STATUS_TONE[r.listing.status]}>{common[locale].status[r.listing.status]}</Badge></p>
        <p className="text-sm text-ink-3">{t.by}: {r.reporter ? r.reporter.name ?? admin[locale].user.unnamed : admin[locale].list.guest}, {when(r.createdAt, locale)}</p>
      </div>
      <div className="flex flex-wrap items-center gap-2 lg:self-center">
        {r.status === 'open' ? (
          <>
            <Button kind="secondary" disabled={busy} onClick={() => set('resolved')}>{t.resolve}</Button>
            <Button kind="ghost" disabled={busy} onClick={() => set('dismissed')}>{t.dismiss}</Button>
            {r.listing.status === 'active' && <Button kind="danger" disabled={busy} onClick={() => setArchiving(true)}>{t.archive}</Button>}
          </>
        ) : <><Badge>{t.status[r.status]}</Badge><Button kind="ghost" disabled={busy} onClick={() => set('open')}>{t.reopen}</Button></>}
      </div>
      <Confirm open={archiving} onClose={() => setArchiving(false)} title={t.archiveTitle} text={t.archiveText} action={t.archive} busy={busy} onConfirm={archive} />
    </li>
  );
}
export const ReportRows = ({ items }: { items: AdminReport[] }) => items.map((r) => <ReportRow key={r.id} r={r} />);

// ── Murojaatlar ──
function LeadRow({ l }: { l: Lead }) {
  const locale = useLocale(), t = admin[locale].lead, c = common[locale], place = usePlace(l.regionId ?? 0, l.districtId), { busy, act } = useAct();
  const wish = [l.intent && c.intent[l.intent], l.propertyType && c.type[l.propertyType], place, l.amount && t.upTo(price(l.amount, l.currency, locale)), l.downPayment != null && t.down(l.downPayment)].filter(Boolean).join(', ');
  return (
    <li className={`${row} md:grid-cols-[minmax(0,1.1fr)_minmax(0,2fr)_11rem]`}>
      <div>
        <h2 className={title}>{l.name}</h2>
        <a href={`tel:${l.phone}`} className={`inline-flex min-h-11 items-center ${textLink}`}>{phone(l.phone)}</a>
        <p className="text-sm text-ink-3">{when(l.createdAt, locale)}</p>
      </div>
      <div className="grid content-start justify-items-start gap-1.5"><Badge>{t.kind[l.kind]}</Badge>{wish && <p>{wish}</p>}{l.comment && <p className="max-w-prose whitespace-pre-wrap text-ink-2 wrap-anywhere">{l.comment}</p>}</div>
      <Select label={<span className="sr-only">{t.status(l.name)}</span>} value={l.status} disabled={busy} onChange={(e) => void act(`/admin/leads/${l.id}`, { method: 'PATCH', body: { status: e.target.value as LeadStatus } }, admin[locale].list.changed)}>{LEAD_STATUSES.map((s) => <option key={s} value={s}>{c.leadStatus[s]}</option>)}</Select>
    </li>
  );
}
export const LeadRows = ({ items }: { items: Lead[] }) => items.map((l) => <LeadRow key={l.id} l={l} />);

// ── Hujjatlar ──
const VERIFICATION_TONE: Record<Verification['status'], Tone> = { pending: 'lit', approved: 'ok', rejected: 'err' };
function VerificationRow({ v }: { v: Verification }) {
  const locale = useLocale(), t = admin[locale].verification, name = v.user.name ?? admin[locale].user.unnamed, { busy, act } = useAct(), [rejecting, setRejecting] = useState(false);
  const decide = (body: { status: 'approved' | 'rejected'; note?: string }) => act(`/admin/verifications/${v.id}`, { method: 'PATCH', body }, t[body.status], () => setRejecting(false));
  return (
    <li className={`${row} md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]`}>
      <div className="grid content-start justify-items-start gap-1">
        <h2 className={title}>{name}</h2>
        <Link href={link('/admin/users', { q: v.user.phone })} className={`inline-flex min-h-11 items-center ${textLink}`}>{phone(v.user.phone)}</Link>
        <p>{t.kind[v.kind]}</p>
        <p className="text-sm text-ink-3">{when(v.createdAt, locale)}</p>
        {v.status !== 'pending' && <Badge tone={VERIFICATION_TONE[v.status]}>{t.status[v.status]}</Badge>}
        {v.note && <p className="max-w-prose text-ink-2 wrap-anywhere">{t.note}: {v.note}</p>}
      </div>
      <div className="grid content-start gap-3">
        <ul className="flex flex-wrap gap-2">
          {v.files.map((key, i) => <li key={key}><a href={`/api/admin/files/${key}`} target="_blank" rel="noreferrer" aria-label={t.file(i + 1)} className="block"><img src={`/api/admin/files/${key}`} alt="" loading="lazy" className="h-48 min-w-24 max-w-full rounded-pane bg-sunken object-contain" /></a></li>)}
        </ul>
        {v.status === 'pending' && (
          <>
            {v.kind === 'agency' && <p className="text-sm text-ink-3">{t.agencyHint}</p>}
            <div className="flex flex-wrap gap-2"><Button busy={busy} disabled={busy} onClick={() => decide({ status: 'approved' })}>{t.approve}</Button><Button kind="danger" disabled={busy} onClick={() => setRejecting(true)}>{t.reject}</Button></div>
          </>
        )}
      </div>
      <ReasonDialog open={rejecting} onClose={() => setRejecting(false)} title={t.rejectTitle} presets="verification" guess={guessLocale(v.user.name ?? '')} busy={busy} onSubmit={(note) => decide({ status: 'rejected', note })} />
    </li>
  );
}
export const VerificationRows = ({ items }: { items: Verification[] }) => items.map((v) => <VerificationRow key={v.id} v={v} />);

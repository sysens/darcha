'use client';
import { Flag, Share2 } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { REPORT_REASONS, type ReportReason } from '@shared';
import { common } from '@/i18n/common';
import { listing } from '@/i18n/listing';
import { api, ApiFail } from '@/lib/api';
import { useLocale } from '../link';
import { Button } from '../ui/button';
import { Dialog } from '../ui/dialog';
import { Choice, Textarea } from '../ui/field';
import { useToast } from '../ui/toast';

const icon = { size: 20, strokeWidth: 1.75, 'aria-hidden': true } as const;

export function ShareButton({ title }: { title: string }) {
  const t = common[useLocale()].action, toast = useToast();
  async function share() {
    const url = location.origin + location.pathname;
    try {
      if (navigator.share) await navigator.share({ title, url });
      else { await navigator.clipboard.writeText(url); toast.ok(t.copied); }
    } catch (e) { if (!['AbortError', 'InvalidStateError'].includes((e as Error).name)) toast.fail(e); } // bekor qilindi yoki tugma ikki marta bosildi (oyna ochiq turibdi)
  }
  return <Button kind="ghost" onClick={share}><Share2 {...icon} />{t.share}</Button>;
}

export function ReportButton({ id }: { id: number }) {
  const locale = useLocale(), t = listing[locale].report, toast = useToast();
  const [open, setOpen] = useState(false), [busy, setBusy] = useState(false), [reason, setReason] = useState<ReportReason>('fake'), [error, setError] = useState<string>();
  async function send(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    setBusy(true); setError(undefined);
    try {
      await api(`/listings/${id}/report`, { body: { reason, body: new FormData(e.currentTarget).get('body') } });
      setOpen(false); toast.ok(t.done);
    } catch (e) { if (e instanceof ApiFail && e.fields.body) setError(e.fields.body); else toast.fail(e); }
    setBusy(false);
  }
  return (
    <>
      <Button kind="ghost" onClick={() => setOpen(true)}><Flag {...icon} />{t.open}</Button>
      <Dialog open={open} onClose={() => setOpen(false)} title={t.title} footer={<Button type="submit" form="report" busy={busy} className="flex-1">{common[locale].action.send}</Button>}>
        <form id="report" onSubmit={send} className="grid gap-5">
          <Choice legend={t.reason} name="reason" value={reason} options={REPORT_REASONS.map((value) => ({ value, label: t.reasons[value] }))} onChange={setReason} />
          <Textarea label={t.body} name="body" optional={t.optional} maxLength={1000} hint={t.bodyHint} error={error} />
        </form>
      </Dialog>
    </>
  );
}

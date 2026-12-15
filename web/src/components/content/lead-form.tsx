'use client';
import { CircleAlert } from 'lucide-react';
import { type FormEvent, type ReactNode, useEffect, useId, useRef, useState } from 'react';
import type { LeadKind } from '@shared';
import { common } from '@/i18n/common';
import { lead } from '@/i18n/content';
import { api, ApiFail } from '@/lib/api';
import { phone as showPhone } from '@/lib/format';
import { Link, useLocale } from '../link';
import { useMe } from '../providers';
import { Button } from '../ui/button';
import { Checkbox, Input, Textarea } from '../ui/field';
import { useToast } from '../ui/toast';

type Errors = Record<string, string>;
type Props = {
  kind: LeadKind; next: string[]; submit: string;
  comment: string; commentHint: string; commentRequired?: boolean;
  /** Rieltorlarga ko'rsatish roziligini so'raydi. */
  share?: boolean;
  /** Turga xos maydonlar va ularning qiymati (LeadInput nomlari bilan). `note` izohning oldiga yoziladi. */
  fields?: (errors: Errors) => ReactNode;
  data?: (form: FormData) => Record<string, unknown>;
  note?: string;
};

/** Ipoteka, maslahat, hamkorlik va yordam arizalari uchun bitta shakl: POST /leads. */
export function LeadForm({ kind, next, submit, comment, commentHint, commentRequired, share, fields, data, note }: Props) {
  const locale = useLocale(), t = lead[locale], me = useMe(), toast = useToast(), id = useId();
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [done, setDone] = useState<{ phone: string; shared: boolean } | null>(null);
  const form = useRef<HTMLFormElement>(null), result = useRef<HTMLDivElement>(null);

  useEffect(() => { form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus(); }, [errors]);
  useEffect(() => { if (done) result.current?.focus(); }, [done]);

  async function send(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const f = new FormData(e.currentTarget), s = (k: string) => String(f.get(k) ?? '').trim();
    const digits = s('phone').replace(/\D/g, ''), shared = f.has('share');
    // Serverdagi soatiga 5 ta chegara xato so'rovni ham sanaydi, shuning uchun oldindan tekshiramiz.
    const bad: Errors = {
      ...(s('name').length < 2 && { name: 'required' }), ...(!digits ? { phone: 'required' } : !/^(998)?\d{9}$/.test(digits) && { phone: 'phone' }),
      ...(commentRequired && !s('comment') && { comment: 'required' }), ...(!f.has('consent') && { consent: t.consentError }),
    };
    setErrors(bad);
    if (Object.keys(bad).length) return;
    setBusy(true);
    try {
      await api('/leads', { body: { kind, name: s('name'), phone: s('phone'), comment: [note, s('comment')].filter(Boolean).join('\n') || null, share: shared, ...data?.(f) } });
      setDone({ phone: `+998${digits.slice(-9)}`, shared });
    } catch (err) {
      if (err instanceof ApiFail && err.status === 422) setErrors(err.fields);
      else if (err instanceof ApiFail && err.status === 429) setErrors({ form: t.tooMany });
      else toast.fail(err);
    } finally { setBusy(false); }
  }

  if (done) return (
    <div ref={result} tabIndex={-1} className="grid justify-items-start gap-4 rounded-frame bg-ok-soft p-5 outline-none md:p-7">
      <h3 className="text-2xl">{t.sent}</h3>
      <p>{t.sentTo(showPhone(done.phone))}</p>
      <ol className="grid list-decimal gap-2 pl-5">{next.map((x) => <li key={x}>{x}</li>)}{done.shared && <li>{t.shared}</li>}</ol>
      <Button kind="outline" onClick={() => setDone(null)}>{t.again}</Button>
    </div>
  );
  return (
    <form ref={form} onSubmit={send} noValidate className="grid gap-5">
      {fields?.(errors)}
      <div className="grid gap-5 sm:grid-cols-2">
        <Input label={t.name} name="name" autoComplete="name" maxLength={80} required defaultValue={me?.name ?? ''} error={errors.name} />
        <Input label={t.phone} name="phone" type="tel" autoComplete="tel" required placeholder="+998 90 123 45 67" defaultValue={me ? showPhone(me.phone) : ''} error={errors.phone} />
      </div>
      <Textarea label={comment} name="comment" maxLength={1800} hint={commentHint} required={commentRequired} optional={commentRequired ? undefined : t.optional} error={errors.comment} />
      <div className="grid gap-1">
        <Checkbox name="consent" required aria-invalid={!!errors.consent || undefined} aria-describedby={`${id}-consent`} label={t.consent} />
        <p id={`${id}-consent`} className="pl-8 text-sm">{errors.consent && <span className="mb-1 flex items-center gap-1.5 text-err"><CircleAlert size={16} strokeWidth={1.75} aria-hidden />{errors.consent}</span>}
          <Link href="/terms" target="_blank" className="text-anor-ink underline underline-offset-4">{t.consentMore}</Link></p>
        {share && <Checkbox name="share" label={<>{t.share} <span className="text-ink-3">({t.optional})</span></>} className="mt-2" />}
      </div>
      <div className="flex flex-wrap items-center gap-4">
        <Button type="submit" size="lg" busy={busy}>{submit}</Button>
        <p role="alert" className="text-err">{errors.form ?? (errors._ && common[locale].error.generic)}</p>
      </div>
    </form>
  );
}

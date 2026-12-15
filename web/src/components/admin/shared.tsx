'use client';
import { useRouter } from 'next/navigation';
import { type FormEvent, useState } from 'react';
import type { ListingStatus, Locale } from '@shared';
import { admin } from '@/i18n/admin';
import { common } from '@/i18n/common';
import { ApiFail, api } from '@/lib/api';
import { useLocale } from '../link';
import { Button } from '../ui/button';
import { Checkbox, Choice, Textarea } from '../ui/field';
import { Dialog } from '../ui/dialog';
import type { Tone } from '../ui/misc';
import { useToast } from '../ui/toast';

export const STATUS_TONE: Record<ListingStatus, Tone> = { draft: 'neutral', pending: 'lit', active: 'ok', rejected: 'err', archived: 'neutral' };
export const LANGUAGES = [{ value: 'uz', label: "O'zbekcha" }, { value: 'ru', label: 'Русский' }, { value: 'en', label: 'English' }] satisfies { value: Locale; label: string }[];

/** O'zgartirish so'rovi: xabar chiqaradi va server ma'lumotini yangilaydi. Xato bo'lsa uni qaytaradi (maydon xatolari uchun). */
export function useAct() {
  const router = useRouter(), toast = useToast(), explained = admin[useLocale()].listing.problems, [busy, setBusy] = useState(false);
  async function act<T = unknown>(path: string, init: Parameters<typeof api>[1], done: string, then?: (r: T) => void | Promise<void>): Promise<ApiFail | undefined> {
    setBusy(true);
    try {
      const r = await api<T>(path, init);
      toast.ok(done);
      await then?.(r);
      router.refresh();
    } catch (e) {
      const fail = e instanceof ApiFail ? e : new ApiFail(0, {});
      if (!(fail.code in explained)) toast.fail(e); // bularning sababini sahifaning o'zi yozadi
      // Boshqa moderator ulgurgan yoki javob yo'lda uzilgan bo'lishi mumkin: haqiqiy holatni ko'rsatamiz.
      if (fail.status !== 422) router.refresh();
      return fail;
    } finally { setBusy(false); }
  }
  return { busy, act };
}

/** Faqat ortga qaytarib bo'lmaydigan yoki boshqalarga ta'sir qiladigan amallar uchun. */
export function Confirm({ open, onClose, title, text, action, busy, onConfirm }: { open: boolean; onClose: () => void; title: string; text: string; action: string; busy: boolean; onConfirm: () => void }) {
  const t = common[useLocale()].action;
  return <Dialog open={open} onClose={onClose} title={title} footer={<><Button kind="danger" busy={busy} disabled={busy} onClick={onConfirm}>{action}</Button><Button kind="ghost" onClick={onClose}>{t.cancel}</Button></>}><p>{text}</p></Dialog>;
}

type ReasonProps = { presets: 'listing' | 'verification'; guess: Locale; busy: boolean; onSubmit: (reason: string) => Promise<ApiFail | undefined> };
export function ReasonDialog({ open, onClose, title, ...p }: ReasonProps & { open: boolean; onClose: () => void; title: string }) {
  return <Dialog open={open} onClose={onClose} title={title}><ReasonForm {...p} /></Dialog>;
}
// showModal() fokusni `autofocus` atributli elementga beradi; React'ning autoFocus'i esa dialog ochilishidan oldin ishlab, natija bermaydi.
const focusFirst = (el: HTMLElement | null) => el?.setAttribute('autofocus', '');

function ReasonForm({ presets, guess, busy, onSubmit }: ReasonProps) {
  const t = admin[useLocale()].reason;
  const [lang, setLang] = useState(guess), [picked, setPicked] = useState<number[]>([]), [extra, setExtra] = useState(''), [error, setError] = useState<string>();
  const list = admin[lang].presets[presets];
  const text = [...list.filter((_, i) => picked.includes(i)), extra.trim()].filter(Boolean).join(' ');
  async function submit(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    if (text.length < 3) return setError('required');
    if (text.length > 500) return setError('too_long');
    const fail = await onSubmit(text);
    setError(fail && (fail.fields.reason ?? fail.fields.note));
  }
  return (
    <form onSubmit={submit} className="grid gap-5">
      <Choice legend={t.lang} name="reason-lang" value={lang} options={LANGUAGES} onChange={setLang} />
      <fieldset lang={lang}>
        <legend className="mb-1 text-sm font-medium text-ink-2">{t.common}</legend>
        {list.map((x, i) => <Checkbox key={i} ref={i ? undefined : focusFirst} label={x} checked={picked.includes(i)} onChange={(e) => setPicked(e.target.checked ? [...picked, i] : picked.filter((n) => n !== i))} className="items-start! py-2 [&>input]:mt-0.5" />)}
      </fieldset>
      <Textarea label={t.extra} lang={lang} value={extra} onChange={(e) => setExtra(e.target.value)} error={error} hint={t.extraHint(text.length)} rows={3} />
      <Button type="submit" kind="danger" busy={busy} disabled={busy}>{t.send}</Button>
    </form>
  );
}

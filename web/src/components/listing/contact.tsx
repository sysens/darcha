'use client';
import { MessageCircle, Phone } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { createContext, type FormEvent, type ReactNode, useContext, useEffect, useRef, useState } from 'react';
import type { Conversation } from '@shared';
import { href } from '@/i18n';
import { common } from '@/i18n/common';
import { listing } from '@/i18n/listing';
import { api, ApiFail } from '@/lib/api';
import { phone as pretty } from '@/lib/format';
import { useLocale } from '../link';
import { useMe } from '../providers';
import { Button, buttonClass } from '../ui/button';
import { Dialog } from '../ui/dialog';
import { Textarea } from '../ui/field';
import { useToast } from '../ui/toast';
import { useLogin } from './use-login';

const icon = { size: 20, strokeWidth: 1.75, 'aria-hidden': true } as const;
const Ctx = createContext<{ phone: string | null; busy: boolean; reveal: () => void; write: () => void }>(null!);
const focus = (el: HTMLElement | null) => el?.focus(); // tugma o'rniga havola keladi, fokus yo'qolmasin

/** Tugmalar ikki joyda turadi (yon ustun va telefondagi pastki qator), ochilgan raqam esa bitta. */
function Buttons({ short }: { short?: boolean }) {
  const t = listing[useLocale()].contact, { phone, busy, reveal, write } = useContext(Ctx);
  return (
    <>
      {phone ? <a ref={focus} href={`tel:${phone}`} aria-label={t.call(pretty(phone))} className={buttonClass({ className: 'flex-1' })}><Phone {...icon} />{pretty(phone)}</a>
        : <Button busy={busy} onClick={reveal} className="flex-1"><Phone {...icon} />{short ? t.phoneShort : t.phone}</Button>}
      <Button kind="outline" onClick={write} className="flex-1"><MessageCircle {...icon} />{short ? t.writeShort : t.write}</Button>
    </>
  );
}
export const ContactButtons = () => <div className="hidden gap-2 md:grid"><Buttons /></div>;

/** Sahifani o'rab turadi: ko'rishni bir marta sanaydi, raqam va xabar oynasini boshqaradi. `contact` yo'q bo'lsa (o'z e'loni) — faqat mazmun. */
export function ListingFrame({ id, count, contact, children }: { id: number; count: boolean; contact: boolean; children: ReactNode }) {
  const locale = useLocale(), t = listing[locale].contact, me = useMe(), login = useLogin(), router = useRouter(), toast = useToast();
  const [phone, setPhone] = useState<string | null>(null), [busy, setBusy] = useState(false), [writing, setWriting] = useState(false), [error, setError] = useState<string>();
  const counted = useRef(false);
  useEffect(() => {
    if (!count || counted.current) return;
    counted.current = true;
    api(`/listings/${id}/view`, { method: 'POST' }).catch(() => {}); // sanoq o'tmasa, odamga buning ahamiyati yo'q
  }, []);

  async function reveal() {
    if (!me) return login();
    if (busy) return;
    setBusy(true);
    try { setPhone((await api<{ phone: string }>(`/listings/${id}/phone`, { method: 'POST' })).phone); } catch (e) { toast.fail(e); }
    setBusy(false);
  }
  async function send(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    setBusy(true); setError(undefined);
    try {
      const chat = await api<Conversation>('/conversations', { body: { listingId: id, body: new FormData(e.currentTarget).get('body') } });
      router.push(href(locale, `/account/messages/${chat.id}`));
    } catch (e) {
      if (e instanceof ApiFail && e.fields.body) setError(e.fields.body); else toast.fail(e);
      setBusy(false);
    }
  }
  if (!contact) return children;
  return (
    <Ctx value={{ phone, busy: busy && !writing, reveal, write: () => { if (!me) return login(); setError(undefined); setWriting(true); } }}>
      {children}
      {/* sticky: pastdagi menyu ustida turadi, sahifa tugaganda esa futerni yopmaydi */}
      <div className="sticky bottom-[calc(57px_+_env(safe-area-inset-bottom))] z-20 mt-8 flex gap-2 border-t bg-surface p-2 md:hidden"><Buttons short /></div>
      <Dialog open={writing} onClose={() => setWriting(false)} title={t.title} footer={<Button type="submit" form="write" busy={busy} className="flex-1">{common[locale].action.send}</Button>}>
        <form id="write" onSubmit={send}><Textarea label={t.body} name="body" defaultValue={t.draft} maxLength={2000} required hint={t.hint} error={error} /></form>
      </Dialog>
    </Ctx>
  );
}

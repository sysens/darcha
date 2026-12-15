'use client';
import { Check, CheckCheck, ChevronLeft, CircleAlert, SendHorizontal } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { Fragment, type KeyboardEvent, useEffect, useRef, useState } from 'react';
import type { Conversation, Message } from '@shared';
import { account } from '@/i18n/account';
import { common } from '@/i18n/common';
import { api, thumb } from '@/lib/api';
import { dayKey, price, time, when } from '@/lib/format';
import { Link, useLocale } from '../link';
import { useLive } from '../providers';
import { Button } from '../ui/button';
import { inputClass } from '../ui/field';
import { Avatar, Badge } from '../ui/misc';
import { useToast } from '../ui/toast';
import { type Chat, merge, receive } from './logic';

const PAGE = 50; // API bir so'rovda shuncha xabar beradi
const bubble = 'max-w-[85%] rounded-frame px-3.5 py-2 break-words whitespace-pre-wrap sm:max-w-[75%]';

export function Thread({ c, initial }: { c: Conversation; initial: Message[] }) {
  const locale = useLocale(), t = account[locale].messages, w = common[locale], router = useRouter(), toast = useToast();
  const [chat, setChat] = useState<Chat>({ messages: initial, pending: [] });
  const [more, setMore] = useState(initial.length === PAGE), [loading, setLoading] = useState(false), [text, setText] = useState(''), [heard, setHeard] = useState('');
  const box = useRef<HTMLDivElement>(null), key = useRef(0), timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const path = `/conversations/${c.id}`, { messages, pending } = chat;
  const lastUnread = messages.findLast((m) => !m.mine && !m.readAt)?.id ?? 0;

  /** Serverdan qayta o'qish: sarlavhadagi son, suhbatlar ro'yxati va "o'qildi" belgilari. Ketma-ket xabarlarda bir marta. */
  const sync = () => { clearTimeout(timer.current); timer.current = setTimeout(() => router.refresh(), 500); };

  useEffect(() => setChat((x) => ({ ...x, messages: merge(x.messages, initial) })), [initial]);

  useLive({ message: (m) => {
    if (m.conversationId !== c.id) return;
    setChat((x) => receive(x, m));
    if (!m.mine) setHeard(t.heard(c.peer.name, m.body));
  } });

  // Yangi xabar faqat sahifa ko'rinib turganda o'qilgan hisoblanadi.
  useEffect(() => {
    if (!lastUnread) return;
    const mark = async () => {
      if (document.visibilityState !== 'visible') return;
      try {
        await api(`${path}/read`, { method: 'POST' });
        const at = new Date().toISOString();
        setChat((x) => ({ ...x, messages: x.messages.map((m) => (m.mine || m.readAt || m.id > lastUnread ? m : { ...m, readAt: at })) }));
        sync();
      } catch { /* keyingi xabar yoki sahifaga qaytishda yana urinamiz */ }
    };
    void mark();
    document.addEventListener('visibilitychange', mark);
    return () => document.removeEventListener('visibilitychange', mark);
  }, [lastUnread]); // eslint-disable-line react-hooks/exhaustive-deps

  // Telefon uxlaganda jonli oqim uziladi va o'tgan xabarlar qayta kelmaydi: qaytganda serverdan olamiz.
  useEffect(() => {
    const back = () => { if (document.visibilityState === 'visible') sync(); };
    document.addEventListener('visibilitychange', back);
    window.addEventListener('online', back);
    return () => { document.removeEventListener('visibilitychange', back); window.removeEventListener('online', back); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  async function older() {
    setLoading(true);
    try {
      const page = await api<Message[]>(`${path}/messages?before=${messages[0]!.id}`);
      setChat((x) => ({ ...x, messages: merge(page, x.messages) }));
      setMore(page.length === PAGE);
    } catch (e) { toast.fail(e); } finally { setLoading(false); }
  }

  async function deliver(k: number, body: string) {
    setChat((x) => ({ ...x, pending: x.pending.map((p) => (p.key === k ? { ...p, failed: false } : p)) }));
    try {
      const m = await api<Message>(`${path}/messages`, { body: { body } });
      setChat((x) => ({ messages: merge(x.messages, [m]), pending: x.pending.filter((p) => p.key !== k) }));
      sync();
    } catch (e) {
      setChat((x) => ({ ...x, pending: x.pending.map((p) => (p.key === k ? { ...p, failed: true } : p)) }));
      toast.fail(e);
    }
  }
  function send() {
    const body = text.trim(), k = ++key.current;
    if (!body) return;
    setText('');
    setChat((x) => ({ ...x, pending: [...x.pending, { key: k, body, failed: false }] }));
    void deliver(k, body);
    box.current?.scrollTo({ top: 0 }); // column-reverse: 0 — eng pastki xabar
  }
  function onKey(e: KeyboardEvent) {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); send(); }
  }
  /** "bugun", "kecha", "12-dekabr": when() dan soat olib tashlanadi. */
  const day = (iso: string) => when(iso, locale).replace(` ${time(iso)}`, '');

  return (
    <>
      <header className="flex items-center gap-3 border-b pb-3 md:p-4">
        <Link href="/account/messages" aria-label={t.backToList} className="-ml-2 grid size-11 shrink-0 place-items-center rounded-control text-ink-2 hover:bg-sunken md:hidden"><ChevronLeft size={20} strokeWidth={1.75} /></Link>
        <Avatar src={c.peer.avatar} name={c.peer.name} />
        <div className="min-w-0"><h2 className="truncate text-lg"><Link href={`/agents/${c.peer.id}`} className="hover:text-anor-ink">{c.peer.name}</Link></h2>{c.peer.verified && <Badge tone="ok">{w.verified}</Badge>}</div>
      </header>
      {c.listing ? (
        <Link href={`/listing/${c.listing.id}`} className="group flex items-center gap-3 border-b py-2.5 md:px-4">
          {c.listing.photo ? <img src={thumb(c.listing.photo)} alt="" className="h-11 w-14 shrink-0 rounded-pane object-cover" /> : <span className="h-11 w-14 shrink-0 rounded-pane bg-sunken" />}
          <span className="min-w-0"><span className="block truncate group-hover:text-anor-ink">{c.listing.title}</span><span className="block font-display font-semibold">{price(c.listing.price, c.listing.currency, locale)}</span></span>
        </Link>
      ) : <p className="border-b py-3 text-ink-3 md:px-4">{t.gone}</p>}

      {/* column-reverse: boshida pastda turadi, eski xabarlar tepaga qo'shilganda o'qilayotgan joy siljimaydi. */}
      <div ref={box} tabIndex={0} role="region" aria-label={c.peer.name} className="flex min-h-0 flex-1 flex-col-reverse overflow-y-auto overscroll-contain">
        <ol className="grid grid-cols-[minmax(0,1fr)] gap-1.5 py-4 md:px-4">
          {/* overflow-anchor: tugma tayanch nuqta bo'lib qolsa, brauzer xabarni emas, uni joyida ushlaydi. */}
          {more && <li className="justify-self-center pb-2 [overflow-anchor:none]"><Button kind="secondary" busy={loading} onClick={older}>{t.older}</Button></li>}
          {!messages.length && !pending.length && <li className="py-6 text-center text-ink-2">{t.first}</li>}
          {messages.map((m, i) => (
            <Fragment key={m.id}>
              {(i === 0 || dayKey(messages[i - 1]!.createdAt) !== dayKey(m.createdAt)) && <li className="py-2 text-center text-sm text-ink-3"><time dateTime={dayKey(m.createdAt)}>{day(m.createdAt)}</time></li>}
              <li className={`${bubble} ${m.mine ? 'justify-self-end bg-anor-soft' : 'justify-self-start bg-sunken'}`}>
                <span className="sr-only">{m.mine ? t.you : c.peer.name}: </span>{m.body}
                <span className="float-right mt-1.5 ml-3 inline-flex items-center gap-1 text-xs whitespace-nowrap text-ink-2">
                  <time dateTime={m.createdAt}>{time(m.createdAt)}</time>
                  {m.mine && (m.readAt ? <CheckCheck size={16} strokeWidth={1.75} role="img" aria-label={t.read} /> : <Check size={16} strokeWidth={1.75} role="img" aria-label={t.sent} />)}
                </span>
              </li>
            </Fragment>
          ))}
          {pending.map((p) => (
            <li key={`p${p.key}`} className="grid justify-items-end gap-1">
              <span className={`${bubble} bg-anor-soft ${p.failed ? '' : 'opacity-60'}`}>{p.body}</span>
              {p.failed ? (
                <span role="alert" className="flex flex-wrap items-center justify-end gap-x-1 text-sm text-err">
                  <CircleAlert size={16} strokeWidth={1.75} aria-hidden />{t.failed}
                  <Button kind="ghost" onClick={() => deliver(p.key, p.body)}>{w.action.retry}</Button>
                  <Button kind="ghost" onClick={() => setChat((x) => ({ ...x, pending: x.pending.filter((y) => y !== p) }))}>{t.discard}</Button>
                </span>
              ) : <span className="text-xs text-ink-3">{t.sending}</span>}
            </li>
          ))}
        </ol>
      </div>
      <p className="sr-only" aria-live="polite">{heard}</p>

      <form onSubmit={(e) => { e.preventDefault(); send(); }} className="flex items-end gap-2 border-t py-3 md:px-4">
        <label className="min-w-0 flex-1">
          <span className="sr-only">{t.write}</span>
          <textarea aria-describedby="chat-keys" placeholder={t.placeholder} rows={1} maxLength={2000} enterKeyHint="send" value={text} onChange={(e) => setText(e.target.value)} onKeyDown={onKey}
            className={`${inputClass} field-sizing-content block h-auto max-h-36 min-h-11 resize-none py-2.5`} />
        </label>
        <Button type="submit" aria-label={w.action.send} title={w.action.send} disabled={!text.trim()} className="w-11 px-0!"><SendHorizontal size={20} strokeWidth={1.75} /></Button>
      </form>
      <p id="chat-keys" className="hidden px-4 pb-3 text-sm text-ink-3 md:block">{t.keys}</p>
    </>
  );
}

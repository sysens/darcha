'use client';
import { CircleAlert, Star } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { type FormEvent, useState } from 'react';
import type { Review } from '@shared';
import { common } from '@/i18n/common';
import { agents } from '@/i18n/content';
import { api, ApiFail } from '@/lib/api';
import { useLocale } from '../link';
import { useMe } from '../providers';
import { Button, ButtonLink, buttonClass } from '../ui/button';
import { Dialog } from '../ui/dialog';
import { Choice, Textarea } from '../ui/field';
import { useToast } from '../ui/toast';

export function ReviewForm({ agentId, mine }: { agentId: number; mine: Review | null }) {
  const locale = useLocale(), t = agents[locale].form, c = common[locale], me = useMe(), toast = useToast(), router = useRouter();
  const [rating, setRating] = useState(mine ? String(mine.rating) : undefined), [body, setBody] = useState(mine?.body ?? '');
  const [busy, setBusy] = useState(false), [ask, setAsk] = useState(false), [error, setError] = useState<'pick' | 'noContact' | null>(null);
  if (me?.id === agentId) return null;

  async function run(work: () => Promise<unknown>, ok: string) {
    if (busy) return;
    setBusy(true); setError(null);
    try { await work(); toast.ok(ok); router.refresh(); } catch (e) {
      if (e instanceof ApiFail && e.code === 'no_contact') setError('noContact'); else toast.fail(e);
    } finally { setBusy(false); setAsk(false); }
  }
  const save = (e: FormEvent) => {
    e.preventDefault();
    if (!rating) return setError('pick');
    void run(() => api(`/agents/${agentId}/review`, { method: 'PUT', body: { rating: Number(rating), body } }), t.saved);
  };
  const remove = () => run(async () => { await api(`/agents/${agentId}/review`, { method: 'DELETE' }); setRating(undefined); setBody(''); }, t.removed);

  return (
    <section className="grid content-start gap-4 rounded-frame bg-sunken p-5">
      <h3 className="text-xl">{mine ? t.mine : t.title}</h3>
      {!me ? <><p className="text-ink-2">{t.login}</p><ButtonLink href={`/login?next=/agents/${agentId}`} className="justify-self-start">{c.nav.login}</ButtonLink></> : (
        <form onSubmit={save} noValidate className="grid gap-4">
          <div>
            <Choice legend={t.rating} name="rating" value={rating} onChange={(v) => { setRating(v); setError(null); }} options={['1', '2', '3', '4', '5'].map((value) => ({
              value, label: <span className="flex items-center gap-1"><span className="sr-only">{t.stars(Number(value))}</span><span aria-hidden>{value}</span><Star size={16} strokeWidth={1.75} aria-hidden className="fill-lit-strong text-lit-strong" /></span>,
            }))} />
            <p role="alert" className="text-sm text-err">{error === 'pick' && <span className="mt-1.5 flex items-center gap-1.5"><CircleAlert size={16} strokeWidth={1.75} aria-hidden />{t.pick}</span>}</p>
          </div>
          <Textarea label={t.body} hint={t.hint} maxLength={2000} value={body} onChange={(e) => setBody(e.target.value)} />
          <div className="flex flex-wrap gap-2"><Button type="submit" busy={busy}>{mine ? t.update : t.save}</Button>{mine && <Button kind="ghost" onClick={() => setAsk(true)}>{c.action.delete}</Button>}</div>
          <div role="alert">{error === 'noContact' && <div className="grid justify-items-start gap-3 rounded-control bg-err-soft p-4 text-err"><p>{t.noContact}</p><a href="#listings" className={buttonClass({ kind: 'outline' })}>{t.toListings}</a></div>}</div>
        </form>
      )}
      <Dialog open={ask} onClose={() => setAsk(false)} title={t.removeAsk} footer={<><Button kind="danger" busy={busy} onClick={remove}>{c.action.delete}</Button><Button kind="ghost" onClick={() => setAsk(false)}>{c.action.cancel}</Button></>}><p className="text-ink-2">{t.removeHint}</p></Dialog>
    </section>
  );
}

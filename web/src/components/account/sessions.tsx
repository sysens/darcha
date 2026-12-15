'use client';
import { Laptop, Smartphone } from 'lucide-react';
import { useState } from 'react';
import type { SessionInfo } from '@shared';
import { account } from '@/i18n/account';
import { api } from '@/lib/api';
import { when } from '@/lib/format';
import { useLocale } from '../link';
import { Button } from '../ui/button';
import { Badge } from '../ui/misc';
import { Confirm } from './confirm';
import { deviceOf } from './logic';
import { useAct } from './use-act';

export function Sessions({ list }: { list: SessionInfo[] }) {
  const locale = useLocale(), t = account[locale].security, { busy, act } = useAct(), [asking, setAsking] = useState(false);
  const end = (path: string, done: string) => act(() => api(path, { method: 'DELETE' }), done);
  return (
    <section className="mt-12">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <div className="grid gap-1"><h2 className="text-2xl">{t.sessions}</h2><p className="text-ink-2">{t.sessionsHint}</p></div>
        {list.length > 1 && <Button kind="danger" onClick={() => setAsking(true)}>{t.endAll}</Button>}
      </div>
      <ul className="border-t">
        {[...list].sort((a, b) => Number(b.current) - Number(a.current)).map((s) => {
          const { browser, os } = deviceOf(s.userAgent), name = browser && os ? t.device(browser, os) : browser ?? os ?? t.unknown, I = os === 'iPhone' || os === 'Android' ? Smartphone : Laptop;
          return (
            <li key={s.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b py-4">
              <I size={20} strokeWidth={1.75} aria-hidden className="shrink-0 text-ink-3" />
              <div className="min-w-0 flex-1 basis-52">
                <p className="font-medium">{name}{s.current && <span className="ml-2"><Badge tone="ok">{t.current}</Badge></span>}</p>
                <p className="text-sm text-ink-3"><span className="block sm:inline">{t.seen(when(s.lastSeenAt, locale))}</span>{s.ip && <span className="block sm:ml-4 sm:inline">{t.ip(s.ip)}</span>}</p>
              </div>
              {!s.current && <Button kind="secondary" disabled={busy} aria-label={t.endNamed(name)} onClick={() => end(`/me/sessions/${s.id}`, t.ended)}>{t.end}</Button>}
            </li>
          );
        })}
      </ul>
      <Confirm open={asking} title={t.endAllTitle} action={t.endAll} danger busy={busy} onClose={() => setAsking(false)} onConfirm={async () => { if (await end('/me/sessions', t.endedAll)) setAsking(false); }}><p>{t.endAllText}</p></Confirm>
    </section>
  );
}

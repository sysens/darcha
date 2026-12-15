'use client';
import { Copy, ShieldCheck } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { type SubmitEvent, useState } from 'react';
import { account } from '@/i18n/account';
import { api } from '@/lib/api';
import { useLocale } from '../link';
import { Button } from '../ui/button';
import { Checkbox, Input } from '../ui/field';
import { useToast } from '../ui/toast';
import { useAct } from './use-act';

export function TwoFactor({ initial, phone }: { initial: boolean; phone: string }) {
  const t = account[useLocale()].security, [on, setOn] = useState(initial), { busy, fields, act } = useAct(), toast = useToast(), router = useRouter();
  const [show, setShow] = useState(false), [recovery, setRecovery] = useState(''), [kept, setKept] = useState(false), [copyError, setCopyError] = useState('');

  async function submit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget, password = new FormData(form).get('password');
    const ok = on
      ? await act(() => api('/me/two-factor', { method: 'DELETE', body: { password } }), t.disabled)
      // Kod ko'rsatilguncha sahifa yangilanmaydi: u faqat shu javobda keladi.
      : await act(async () => setRecovery((await api<{ recovery: string }>('/me/two-factor', { body: { password } })).recovery), t.enabled, false);
    if (ok) { form.reset(); setOn(!on); }
  }
  async function copy() {
    try { await navigator.clipboard.writeText(recovery); toast.ok(t.copied); setCopyError(''); } catch { setCopyError(t.copyFailed); }
  }
  return (
    <section className="max-w-xl">
      <h2 className="text-2xl">{t.twoFactor}</h2>
      {recovery ? (
        <div className="mt-4 grid justify-items-start gap-4">
          <h3 className="text-lg">{t.recovery}</h3>
          <p id="recovery-text" className="text-ink-2">{t.recoveryText}</p>
          <p className="select-all rounded-control border border-line-strong bg-surface px-4 py-3 text-xl font-semibold tracking-wider">{recovery}</p>
          <Button kind="outline" autoFocus aria-describedby="recovery-text" onClick={copy}><Copy size={20} strokeWidth={1.75} aria-hidden />{t.copy}</Button>
          <p role="alert" className="text-sm text-err empty:hidden">{copyError}</p>
          <Checkbox label={t.keep} checked={kept} onChange={(e) => setKept(e.target.checked)} />
          <Button disabled={!kept} onClick={() => { setRecovery(''); setKept(false); router.refresh(); }}>{t.finish}</Button>
        </div>
      ) : (
        <>
          <p className="mt-2 flex gap-3 text-ink-2">{on && <ShieldCheck size={20} strokeWidth={1.75} aria-hidden className="mt-0.5 shrink-0 text-ok-ink" />}{on ? t.on : t.off}</p>
          <form onSubmit={submit} className="mt-5 grid justify-items-start gap-2">
            <input className="hidden" type="text" name="username" autoComplete="username" value={phone} readOnly />
            <Input key={String(on)} name="password" type={show ? 'text' : 'password'} label={t.password} hint={on ? t.disableHint : t.passwordHint} autoComplete={on ? 'current-password' : 'new-password'} required minLength={on ? undefined : 8} maxLength={200} error={fields.password} className="w-full max-w-sm" />
            <Checkbox label={t.show} checked={show} onChange={(e) => setShow(e.target.checked)} />
            <Button type="submit" kind={on ? 'danger' : 'primary'} busy={busy}>{on ? t.disable : t.enable}</Button>
          </form>
        </>
      )}
    </section>
  );
}

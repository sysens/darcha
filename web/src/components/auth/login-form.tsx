'use client';
import { CircleAlert } from 'lucide-react';
import { type FormEvent, type ReactNode, useEffect, useState } from 'react';
import { auth } from '@/i18n/auth';
import { api, ApiFail } from '@/lib/api';
import { phone as pretty } from '@/lib/format';
import { Link, useLocale } from '../link';
import { PhoneInput } from '../sell/masked-input';
import { Button } from '../ui/button';
import { Choice, Input } from '../ui/field';
import { useToast } from '../ui/toast';

type Step = 'phone' | 'code' | 'password' | 'recovery' | 'name';
type Verified = { ok: boolean; isNew?: boolean; twoFactor?: boolean };
const RESEND = 60; // API ham shu muddatda bittadan ko'p SMS yubormaydi

/** `to` — tayyor, tekshirilgan manzil. `named` yo'q odam kirgan, lekin ismini yozmagan. */
export function LoginForm({ to, start }: { to: string; start: 'phone' | 'name' }) {
  const locale = useLocale(), t = auth[locale], toast = useToast();
  const [step, setStep] = useState<Step>(start), [busy, setBusy] = useState(false);
  const [digits, setDigits] = useState(''), [code, setCode] = useState(''), [secret, setSecret] = useState(''), [name, setName] = useState('');
  const [role, setRole] = useState<'user' | 'agent'>('user');
  const [err, setErr] = useState<Record<string, string>>({}), [alert, setAlert] = useState<{ text: string; help?: boolean } | null>(null);
  const [dev, setDev] = useState<string>(), [recent, setRecent] = useState(false);
  const [until, setUntil] = useState(0), [now, setNow] = useState(0);
  const phone = `+998${digits}`, left = Math.max(0, Math.ceil((until - now) / 1000));

  useEffect(() => { // muddat soatga qaraydi: odam SMS ilovasiga o'tib qaytsa ham to'g'ri son chiqadi
    if (!until) return;
    const id = setInterval(() => { setNow(Date.now()); if (Date.now() >= until) clearInterval(id); }, 1000);
    return () => clearInterval(id);
  }, [until]);

  const go = (s: Step) => { setStep(s); setErr({}); setAlert(null); };
  // To'liq o'tish: server yangi cookie'ni ko'rishi va butun sahifa kirgan holatda chizilishi kerak.
  const enter = () => { location.assign(to); return true; };

  /** `run` true qaytarsa, sahifa almashyapti va tugma band holicha qoladi. */
  async function act(run: () => Promise<boolean | void>) {
    if (busy) return;
    setBusy(true); setErr({}); setAlert(null);
    let leaving: boolean | void = false;
    try { leaving = await run(); } catch (e) {
      const f = e instanceof ApiFail ? e.fields : {};
      if (f.code) { setStep('code'); setCode(''); setErr({ code: f.code === 'expired' ? t.err.codeExpired : t.err.codeWrong }); }
      else if (f.password) setErr({ password: t.err.password });
      else if (f.recovery) setErr({ recovery: t.err.recovery });
      else if (f.name) setErr({ name: t.err.name });
      else if (f.phone) { setStep('phone'); setErr({ phone: 'phone' }); }
      else if (e instanceof ApiFail && e.code === 'blocked') setAlert({ text: t.err.blocked, help: true });
      else if (e instanceof ApiFail && e.status === 429) setAlert({ text: t.err.tooMany });
      else toast.fail(e);
    }
    if (!leaving) setBusy(false);
  }
  const sendCode = (again?: boolean) => act(async () => {
    let wasRecent = false;
    try {
      setDev((await api<{ devCode?: string }>('/auth/code', { body: { phone } })).devCode);
    } catch (e) {
      if (!(e instanceof ApiFail && e.code === 'code_recent')) throw e;
      wasRecent = true; // kod hali amal qiladi, shuning uchun uni yozadigan joyga o'tamiz
    }
    setRecent(wasRecent); setCode(''); setNow(Date.now()); setUntil(Date.now() + RESEND * 1000); setStep('code');
    if (again && !wasRecent) toast.ok(t.code.resent);
  });
  const verify = (code: string) => act(async () => {
    const r = await api<Verified>('/auth/verify', { body: { phone, code, locale } });
    if (r.twoFactor) { setSecret(''); return go('password'); }
    if (r.isNew) return go('name');
    return enter();
  });
  const second = () => act(async () => { await api('/auth/two-factor', { body: { phone, code, [step]: secret } }); return enter(); });
  const save = () => act(async () => { await api('/me', { method: 'PATCH', body: { name, role } }); return enter(); });

  // key'da until ham bor: yangi kod olinganda bosilgan tugma yo'qoladi, fokus kod maydoniga qaytsin.
  const screen = (title: string, lead: string, submit: () => void, children: ReactNode) => (
    <form key={step + until} noValidate onSubmit={(e: FormEvent) => { e.preventDefault(); submit(); }} className="grid gap-5">
      <div className="grid gap-2"><h1 className="text-3xl md:text-4xl">{title}</h1><p className="text-ink-2">{lead}</p></div>
      {alert && <p role="alert" className="flex gap-2.5 rounded-control bg-err-soft px-4 py-3 text-err"><CircleAlert size={20} strokeWidth={1.75} aria-hidden className="mt-0.5 shrink-0" /><span>{alert.text}{alert.help && <> <Link href="/help" className="font-medium underline underline-offset-4">{t.help}</Link></>}</span></p>}
      {children}
    </form>
  );
  const other = 'justify-self-start -ml-4';

  if (step === 'phone') return screen(t.phone.title, t.phone.lead, () => (digits.length === 9 ? sendCode() : setErr({ phone: 'phone' })), <>
    <PhoneInput label={t.phone.label} name="phone" value={digits} onValue={(d) => { setDigits(d); setErr({}); }} error={err.phone} autoFocus />
    <Button type="submit" size="lg" busy={busy}>{t.phone.submit}</Button>
    <p className="text-sm text-ink-3">{t.phone.terms} <Link href="/terms" className="text-ink-2 underline underline-offset-4 hover:text-ink">{t.phone.termsLink}</Link></p>
  </>);

  if (step === 'code') return screen(t.code.title, t.code.lead(pretty(phone)), () => (code.length === 6 ? verify(code) : setErr({ code: t.err.codeWrong })), <>
    {recent && <p role="status" className="rounded-control bg-sunken px-4 py-3 text-ink-2">{t.code.recent}</p>}
    {dev && <p className="rounded-control border border-dashed border-line-strong px-4 py-3 text-sm text-ink-2">{t.code.dev} <b className="font-semibold text-ink">{dev}</b></p>}
    <Input label={t.code.label} name="code" value={code} error={err.code} inputMode="numeric" autoComplete="one-time-code" autoFocus readOnly={busy}
      onChange={(e) => { const v = e.target.value.replace(/\D/g, '').slice(0, 6); setCode(v); setErr({}); if (v.length === 6 && v !== code) verify(v); }} />
    <Button type="submit" size="lg" busy={busy}>{t.code.submit}</Button>
    <div className="grid justify-items-start gap-1">
      {left > 0 ? <p className="flex min-h-11 items-center text-ink-3">{t.code.wait(left)}</p> : <Button kind="ghost" className={other} disabled={busy} onClick={() => sendCode(true)}>{t.code.resend}</Button>}
      <Button kind="ghost" className={other} disabled={busy} onClick={() => go('phone')}>{t.code.change}</Button>
    </div>
  </>);

  if (step === 'password' || step === 'recovery') {
    const x = t[step], pass = step === 'password';
    return screen(x.title, x.lead, () => (secret.trim() ? second() : setErr({ [step]: 'required' })), <>
      <Input label={x.label} name={step} type={pass ? 'password' : 'text'} autoComplete={pass ? 'current-password' : 'off'} autoCapitalize={pass ? undefined : 'characters'} spellCheck={false}
        value={secret} error={err[step]} placeholder={pass ? undefined : 'XXXX-XXXX-XXXX'} autoFocus onChange={(e) => { setSecret(e.target.value); setErr({}); }} />
      <Button type="submit" size="lg" busy={busy}>{x.submit}</Button>
      <Button kind="ghost" className={`${other} whitespace-normal text-left`} disabled={busy} onClick={() => { setSecret(''); go(pass ? 'recovery' : 'password'); }}>{x.other}</Button>
    </>);
  }

  return screen(t.name.title, t.name.lead, save, <>
    <Input label={t.name.label} name="name" autoComplete="name" maxLength={80} value={name} error={err.name} autoFocus onChange={(e) => { setName(e.target.value); setErr({}); }} />
    <Choice legend={t.name.who} name="role" value={role} onChange={setRole} options={[{ value: 'user', label: t.name.self }, { value: 'agent', label: t.name.agent }]} />
    <Button type="submit" size="lg" busy={busy}>{t.name.submit}</Button>
  </>);
}

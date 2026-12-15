'use client';
import { useRouter } from 'next/navigation';
import { type SubmitEvent, useState } from 'react';
import type { Locale, Me } from '@shared';
import { href, LOCALES } from '@/i18n';
import { account, LANGUAGES } from '@/i18n/account';
import { common } from '@/i18n/common';
import { api } from '@/lib/api';
import { phone } from '@/lib/format';
import { useLocale } from '../link';
import { Button } from '../ui/button';
import { Choice, Input, Textarea } from '../ui/field';
import { Avatar } from '../ui/misc';
import { FilePick, MAX_FILE } from './file-pick';
import { useAct } from './use-act';

/** Surat tanlangan zahoti saqlanadi, pastdagi formani kutmaydi. */
export function AvatarField({ me }: { me: Me }) {
  const t = account[useLocale()].profile, { busy, act } = useAct(), [error, setError] = useState('');
  const save = (avatar: string | null) => act(() => api('/me', { method: 'PATCH', body: { avatar } }), t.photoSaved);
  async function pick([file]: File[]) {
    if (file!.size > MAX_FILE) return setError(t.tooBig);
    setError('');
    const body = new FormData();
    body.append('file', file!);
    const ok = await act(async () => { const { url } = await api<{ url: string }>('/uploads', { body }); await api('/me', { method: 'PATCH', body: { avatar: url } }); }, t.photoSaved);
    if (!ok) setError(t.photoFailed);
  }
  return (
    <div className="flex flex-wrap items-center gap-5" aria-busy={busy}>
      <Avatar src={me.avatar} name={me.name ?? me.phone.slice(-2)} size={88} />
      <div className="grid gap-2">
        <div className="flex flex-wrap gap-2"><FilePick label={me.avatar ? t.changePhoto : t.pickPhoto} disabled={busy} describedBy="photo-hint" onPick={pick} />{me.avatar && <Button kind="ghost" disabled={busy} onClick={() => save(null)}>{t.removePhoto}</Button>}</div>
        <p id="photo-hint" className="text-sm text-ink-3">{t.photoHint}</p>
        <p role="alert" className="text-sm text-err empty:hidden">{error}</p>
      </div>
    </div>
  );
}

export function ProfileForm({ me }: { me: Me }) {
  const locale = useLocale(), t = account[locale].profile, c = common[locale], router = useRouter(), { busy, fields, act } = useAct();
  const [role, setRole] = useState(me.role === 'agent' ? 'agent' as const : 'user' as const), [lang, setLang] = useState<Locale>(me.locale);

  async function save(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const body = { name: f.get('name'), about: String(f.get('about')).trim() || null, locale: lang, ...(me.role !== 'admin' && { role }) };
    if (await act(() => api('/me', { method: 'PATCH', body }), t.saved) && lang !== me.locale && lang !== locale) router.push(href(lang, '/account/profile'));
  }
  return (
    <form onSubmit={save} className="grid gap-6">
      <Input name="name" label={t.name} hint={t.nameHint} defaultValue={me.name ?? ''} autoComplete="name" required minLength={2} maxLength={80} error={fields.name} />
      <Textarea name="about" label={t.about} hint={t.aboutHint} defaultValue={me.about ?? ''} maxLength={1000} error={fields.about} />
      {me.role !== 'admin' && (
        <div className="grid gap-2">
          <Choice legend={t.role} name="role" value={role} options={[{ value: 'user', label: t.user }, { value: 'agent', label: t.agent }]} onChange={setRole} />
          <p aria-live="polite" className="text-sm text-ink-3">{role === 'agent' ? t.agentHint : t.userHint}</p>
        </div>
      )}
      <div className="grid gap-2">
        <Choice legend={t.language} name="locale" value={lang} options={LOCALES.map((l) => ({ value: l, label: LANGUAGES[l] }))} onChange={setLang} />
        <p className="text-sm text-ink-3">{t.languageHint}</p>
      </div>
      <div><p className="text-sm font-medium text-ink-2">{t.phone}</p><p className="mt-1">{phone(me.phone)}</p><p className="mt-1 text-sm text-ink-3">{t.phoneHint}</p></div>
      <Button type="submit" busy={busy} className="justify-self-start">{c.action.save}</Button>
    </form>
  );
}

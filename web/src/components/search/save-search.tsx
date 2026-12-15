'use client';
import { Bookmark } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import type { ListingQuery, SavedSearch } from '@shared';
import { common } from '@/i18n/common';
import { search } from '@/i18n/search';
import { api, ApiFail } from '@/lib/api';
import { toQuery } from '@/lib/search';
import { useLocale } from '../link';
import { useLogin } from '../listing/use-login';
import { useGeo, useMe } from '../providers';
import { Button } from '../ui/button';
import { Dialog } from '../ui/dialog';
import { Checkbox, Input } from '../ui/field';
import { useToast } from '../ui/toast';
import { filterLabel } from './labels';
import { activeFilters } from './logic';

export function SaveSearch({ q }: { q: ListingQuery }) {
  const locale = useLocale(), t = search[locale].save, me = useMe(), geo = useGeo(), login = useLogin(), toast = useToast();
  const [open, setOpen] = useState(false), [busy, setBusy] = useState(false), [errors, setErrors] = useState<Record<string, string>>({});
  const on = activeFilters(q);
  if (!on.length) return null;
  const name = on.map((f) => filterLabel(f.key, q, locale, geo)).join(', ').slice(0, 80);

  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const form = new FormData(e.currentTarget);
    setBusy(true); setErrors({});
    try {
      await api<SavedSearch>('/me/searches', { body: { name: form.get('name'), notify: form.has('notify'), query: Object.fromEntries(new URLSearchParams(toQuery({ ...q, page: undefined }))) } });
      setOpen(false); toast.ok(t.done);
    } catch (e) { if (e instanceof ApiFail && e.fields.name) setErrors(e.fields); else toast.fail(e); }
    setBusy(false);
  }
  return (
    <>
      <Button kind="outline" onClick={() => { if (!me) return login(); setErrors({}); setOpen(true); }}><Bookmark size={20} strokeWidth={1.75} />{t.open}</Button>
      <Dialog open={open} onClose={() => setOpen(false)} title={t.open} footer={<Button type="submit" form="save-search" busy={busy} className="flex-1">{common[locale].action.save}</Button>}>
        <form id="save-search" onSubmit={save} className="grid gap-4">
          <Input label={t.name} name="name" defaultValue={name} maxLength={80} required hint={t.nameHint} error={errors.name} />
          <Checkbox label={t.notify} name="notify" defaultChecked />
        </form>
      </Dialog>
    </>
  );
}

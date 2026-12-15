'use client';
import { Trash2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import type { ListingStatus } from '@shared';
import { common } from '@/i18n/common';
import { sell } from '@/i18n/sell';
import { api, ApiFail } from '@/lib/api';
import { Confirm } from '../account/confirm';
import { useLocale } from '../link';
import { Button, ButtonLink, IconButton } from '../ui/button';
import { useToast } from '../ui/toast';
import { LimitDialog } from './limit-dialog';

type Action = 'publish' | 'archive' | 'renew' | 'delete';

/** `expired` — muddati tugab yopilgan: tekshiruvsiz uzaytiriladi. Qo'lda arxivlangani esa qayta tekshiruvdan o'tadi. */
export function RowActions({ id, title, status, expired }: { id: number; title: string; status: ListingStatus; expired: boolean }) {
  const locale = useLocale(), t = sell[locale], router = useRouter(), toast = useToast();
  const [pending, start] = useTransition(), [asking, setAsking] = useState(false), [limit, setLimit] = useState(false);
  const run = (action: Action) => start(async () => {
    try {
      if (action === 'delete') await api(`/listings/${id}`, { method: 'DELETE' }); else await api(`/listings/${id}/status`, { body: { action } });
      setAsking(false);
      toast.ok(action === 'publish' ? t.toast.sent : t.toast[action]);
      router.refresh();
    } catch (e) { if (e instanceof ApiFail && e.code === 'listing_limit') setLimit(true); else toast.fail(e); }
  });
  const button = (action: Action, label: string, kind: 'primary' | 'ghost') => <Button kind={kind} disabled={pending} onClick={() => run(action)}>{label}</Button>;
  return (
    <div className="flex flex-wrap items-center gap-2" aria-busy={pending || undefined}>
      {status === 'active' && <ButtonLink href={`/account/listings/${id}/promote`} kind="lit">{t.mine.promote}</ButtonLink>}
      {status === 'draft' && button('publish', t.mine.publish, 'primary')}
      {status === 'archived' && (expired ? button('renew', t.mine.renew, 'primary') : button('publish', t.mine.again, 'primary'))}
      <ButtonLink href={`/account/listings/${id}/edit`} kind={status === 'rejected' ? 'primary' : 'secondary'}>{common[locale].action.edit}</ButtonLink>
      {status === 'active' && button('renew', t.mine.renew, 'ghost')}
      {(status === 'active' || status === 'pending') && button('archive', t.mine.archive, 'ghost')}
      <IconButton label={common[locale].action.delete} disabled={pending} onClick={() => setAsking(true)}><Trash2 size={20} strokeWidth={1.75} /></IconButton>
      <Confirm open={asking} title={t.mine.deleteTitle} action={common[locale].action.delete} danger busy={pending} onConfirm={() => run('delete')} onClose={() => setAsking(false)}>
        <p className="break-words">{t.mine.deleteText(title)}</p>{(status === 'active' || status === 'pending') && <p>{t.mine.deleteHint}</p>}
      </Confirm>
      <LimitDialog open={limit} onClose={() => setLimit(false)} />
    </div>
  );
}

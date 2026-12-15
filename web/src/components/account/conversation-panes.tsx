'use client';
import { useSelectedLayoutSegment } from 'next/navigation';
import { type ReactNode, useEffect, useState } from 'react';
import type { Conversation } from '@shared';
import { account } from '@/i18n/account';
import { common } from '@/i18n/common';
import { api } from '@/lib/api';
import { when } from '@/lib/format';
import { Link, useLocale } from '../link';
import { useLive } from '../providers';
import { ButtonLink } from '../ui/button';
import { Avatar, Empty } from '../ui/misc';
import { bump } from './logic';

/** Chapda suhbatlar, o'ngda yozishma. Telefonda bir vaqtda bittasi ko'rinadi. */
export function ConversationPanes({ initial, children }: { initial: Conversation[]; children: ReactNode }) {
  const locale = useLocale(), t = account[locale].messages, c = common[locale], open = Number(useSelectedLayoutSegment());
  const [list, setList] = useState(initial);
  useEffect(() => setList(initial), [initial]);
  useLive({ message: (m) => {
    if (m.readAt) return; // yangi xabar emas, eskisi o'qildi
    if (list.some((x) => x.id === m.conversationId)) setList((l) => bump(l, m));
    else api<Conversation[]>('/conversations').then(setList).catch(() => {}); // birinchi marta yozgan odam
  } });

  const title = <h1 className={`mb-4 text-3xl md:text-4xl ${open ? 'sr-only md:not-sr-only md:mb-4' : ''}`}>{c.nav.messages}</h1>;
  if (!list.length && !open) return <>{title}<Empty title={t.empty} hint={t.emptyHint}><ButtonLink href="/search">{c.error.toSearch}</ButtonLink></Empty></>;
  return (
    <>
      {title}
      <div className="md:grid md:h-[calc(100dvh-13rem)] md:min-h-120 md:grid-rows-[minmax(0,1fr)] md:grid-cols-[17rem_minmax(0,1fr)] md:overflow-hidden md:rounded-frame md:border md:bg-surface xl:grid-cols-[20rem_minmax(0,1fr)]">
        <nav aria-label={t.list} className={`md:block md:overflow-y-auto md:border-r ${open ? 'hidden' : ''}`}>
          <ul className="border-t md:border-t-0">
            {list.map((x) => {
              const here = x.id === open, unread = here ? 0 : x.unread;
              return (
                <li key={x.id} className="border-b">
                  <Link href={`/account/messages/${x.id}`} aria-current={here ? 'page' : undefined} className={`flex items-center gap-3 py-3 transition-colors duration-150 md:px-4 ${here ? 'md:bg-anor-soft' : 'md:hover:bg-sunken'}`}>
                    <Avatar src={x.peer.avatar} name={x.peer.name} />
                    <span className="min-w-0 flex-1">
                      <span className="flex items-baseline justify-between gap-2"><b className="truncate font-medium">{x.peer.name}</b>{x.lastMessage && <time dateTime={x.lastMessage.createdAt} className="shrink-0 text-sm text-ink-3">{when(x.lastMessage.createdAt, locale)}</time>}</span>
                      {x.listing && <span className="block truncate text-sm text-ink-3">{x.listing.title}</span>}
                      <span className="flex items-center gap-2">
                        <span className={`min-w-0 flex-1 truncate ${unread ? 'font-medium text-ink' : 'text-ink-2'}`}>{x.lastMessage?.mine && `${t.you}: `}{x.lastMessage?.body}</span>
                        {unread > 0 && <span className="rounded-full bg-anor px-2 text-sm font-semibold text-on-anor"><span aria-hidden>{unread}</span><span className="sr-only">{t.unread(unread)}</span></span>}
                      </span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        {/* Telefonda: ekran balandligidan yuqori va pastki panellar hamda tepadagi bo'shliq ayriladi. */}
        <div className={`min-h-0 md:flex md:flex-col ${open ? 'flex h-[calc(100dvh-8.75rem-env(safe-area-inset-bottom))] flex-col md:h-auto' : 'hidden'}`}>{children}</div>
      </div>
    </>
  );
}

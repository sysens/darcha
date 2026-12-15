import { redirect } from 'next/navigation';
import type { ListingCard, Page } from '@shared';
import { type AccountProps, enter, pageOf, titled } from '@/components/account/page';
import { ListingGrid } from '@/components/listing-card';
import { ButtonLink } from '@/components/ui/button';
import { Empty, PageHead, Pagination } from '@/components/ui/misc';
import { href } from '@/i18n';
import { common } from '@/i18n/common';
import { num } from '@/lib/format';
import { sapi } from '@/lib/server';

const PATH = '/account/favorites';
export const generateMetadata = titled((_, n) => n.favorites);

export default async function Favorites({ params, searchParams }: AccountProps) {
  const { locale, t } = await enter(params, PATH);
  const page = pageOf((await searchParams).page), list = await sapi<Page<ListingCard>>(`/me/favorites?page=${page}`);
  if (!list.items.length && page > 1) redirect(href(locale, PATH)); // oxirgi sahifadagi e'lonlar ro'yxatdan chiqib ketgan
  return (
    <>
      <PageHead title={common[locale].nav.favorites} />
      {list.items.length ? (
        <>
          <h2 className="mb-5 font-sans text-base font-normal tracking-normal text-ink-2">{num(list.total)} {common[locale].homes(list.total)}</h2>
          {/* Yon menyu joy oladi: kartalar bosh sahifadagidan bitta kam ustunda. */}
          <div className="lg:[&>div]:grid-cols-2 xl:[&>div]:grid-cols-3"><ListingGrid items={list.items} /></div>
        </>
      ) : <Empty title={t.favorites.empty} hint={t.favorites.emptyHint}><ButtonLink href="/search">{common[locale].error.toSearch}</ButtonLink></Empty>}
      <Pagination {...list} locale={locale} to={(n) => `${PATH}?page=${n}`} />
    </>
  );
}

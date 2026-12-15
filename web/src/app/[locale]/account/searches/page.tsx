import type { SavedSearch } from '@shared';
import { type AccountProps, enter, titled } from '@/components/account/page';
import { SearchRow } from '@/components/account/search-row';
import { ButtonLink } from '@/components/ui/button';
import { Empty, PageHead } from '@/components/ui/misc';
import { common } from '@/i18n/common';
import { sapi } from '@/lib/server';

export const generateMetadata = titled((t) => t.searches);

export default async function Searches({ params }: AccountProps) {
  const { locale, t } = await enter(params, '/account/searches');
  const list = await sapi<SavedSearch[]>('/me/searches');
  return (
    <>
      <PageHead title={t.nav.searches} lead={t.searches.lead} />
      {list.length ? <ul className="border-t">{list.map((s) => <SearchRow key={s.id} s={s} />)}</ul>
        : <Empty title={t.searches.empty} hint={t.searches.emptyHint}><ButtonLink href="/search">{common[locale].nav.search}</ButtonLink></Empty>}
    </>
  );
}

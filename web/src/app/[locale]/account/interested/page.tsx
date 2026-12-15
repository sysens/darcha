import type { InterestedPerson } from '@shared';
import { type AccountProps, enter, getConversations, titled } from '@/components/account/page';
import { Link } from '@/components/link';
import { groupInterested } from '@/components/sell/form';
import { ButtonLink } from '@/components/ui/button';
import { Avatar, Empty, PageHead } from '@/components/ui/misc';
import { sell } from '@/i18n/sell';
import { thumb } from '@/lib/api';
import { when } from '@/lib/format';
import { sapi } from '@/lib/server';

export const generateMetadata = titled((t) => t.interested);

export default async function InterestedPage({ params }: AccountProps) {
  const { locale } = await enter(params, '/account/interested'), t = sell[locale].people;
  const [rows, chats] = await Promise.all([sapi<InterestedPerson[]>('/me/interested'), getConversations()]);
  if (!rows.length) return <><PageHead title={t.title} /><Empty title={t.empty} hint={t.emptyHint}><ButtonLink href="/account/listings" kind="outline">{t.toMine}</ButtonLink></Empty></>;
  return (
    <>
      <PageHead title={t.title} lead={t.lead} />
      {groupInterested(rows).map(({ listing, people }) => (
        <section key={listing.id} className="mt-10 first-of-type:mt-0">
          <div className="flex items-center gap-4 border-b pb-4">
            {listing.photo && <img src={thumb(listing.photo)} alt="" className="aspect-[4/3] w-20 shrink-0 rounded-pane object-cover" />}
            <h2 className="min-w-0 break-words text-xl"><Link href={`/listing/${listing.id}`} className="hover:text-anor-ink">{listing.title}</Link></h2>
          </div>
          <ul>
            {people.map((p) => {
              // API sotuvchiga suhbatni birinchi bo'lib boshlashga ruxsat bermaydi: faqat xaridor ochgan suhbatga o'tish mumkin.
              const chat = chats.find((c) => c.peer.id === p.id && c.listing?.id === listing.id);
              return (
                <li key={p.id} className="flex flex-wrap items-center gap-x-4 gap-y-3 border-b py-4">
                  <Avatar src={p.avatar} name={p.name} />
                  <p className="min-w-0 flex-1 basis-40"><b className="block break-words font-medium">{p.name}</b><span className="block text-ink-2 first-letter:uppercase">{p.kinds.map((k) => t.kind[k]).join(', ')}</span><time dateTime={p.at} className="text-sm text-ink-3">{when(p.at, locale)}</time></p>
                  {chat && <ButtonLink href={`/account/messages/${chat.id}`} kind="secondary">{t.reply}</ButtonLink>}
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </>
  );
}

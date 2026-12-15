import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';
import type { AgentProfile, ArticleCard, Facade, ListingCard as Card, Page } from '@shared';
import { FacadeHero } from '@/components/home/facade-hero';
import { MortgageTeaser } from '@/components/home/mortgage-teaser';
import { Places } from '@/components/home/places';
import { Link } from '@/components/link';
import { ListingCard, ListingGrid } from '@/components/listing-card';
import { ButtonLink } from '@/components/ui/button';
import { Avatar, Rating } from '@/components/ui/misc';
import { isLocale } from '@/i18n';
import { home } from '@/i18n/home';
import { date } from '@/lib/format';
import { papi, sapi } from '@/lib/server';

const Head = ({ title, to, all }: { title: string; to?: string; all?: string }) => (
  <div className="mb-7 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2"><h2 className="text-3xl md:text-4xl">{title}</h2>{to && <Link href={to} className="font-medium text-anor-ink underline decoration-line-strong underline-offset-4 hover:decoration-current">{all}</Link>}</div>
);
const Section = ({ children, className = '' }: { children: ReactNode; className?: string }) => <section className={`wrap mt-20 ${className}`}>{children}</section>;

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = home[locale];
  const [facade, fresh, vip, counts, agents, news] = await Promise.all([
    papi<Facade>('/facade?deal=sale', 60), sapi<Page<Card>>('/listings?limit=8'), sapi<Page<Card>>('/listings?vip=1&limit=8'),
    papi<{ byDistrict: Record<string, number>; byRegion: Record<string, number> }>('/listings/counts', 120),
    papi<Page<AgentProfile>>('/agents?limit=4&sort=rating', 120), papi<Page<ArticleCard>>('/articles?limit=3', 120),
  ]);
  const [lead, ...rest] = news.items;
  return (
    <>
      <FacadeHero initial={facade} />
      {vip.items.length > 0 && (
        <Section className="mt-16">
          <Head title={t.vip} to="/search?vip=1" all={t.freshAll} />
          <div className="-mx-4 flex snap-x scroll-px-4 gap-5 overflow-x-auto px-4 pb-3 md:-mx-8 md:scroll-px-8 md:px-8">{vip.items.map((l) => <div key={l.id} className="w-[82vw] max-w-[26rem] shrink-0 snap-start"><ListingCard l={l} /></div>)}</div>
        </Section>
      )}
      <Places {...counts} />
      <Section><Head title={t.fresh} to="/search" all={t.freshAll} /><ListingGrid items={fresh.items} /></Section>
      <MortgageTeaser />
      <section className="mt-20 bg-facade text-on-facade">
        <div className="wrap grid items-center gap-8 py-14 md:grid-cols-[1fr_auto]"><div><h2 className="max-w-[18ch] text-4xl md:text-5xl">{t.sell.title}</h2><p className="mt-4 max-w-prose text-lg text-on-facade-2">{t.sell.lead}</p></div><ButtonLink href="/post" kind="lit" size="lg">{t.sell.cta}</ButtonLink></div>
      </section>
      <Section className="grid grid-cols-1 gap-x-16 gap-y-16 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        {lead && (
          <div>
            <Head title={t.news} to="/news" all={t.newsAll} />
            <article className="group relative grid gap-5 sm:grid-cols-[1.1fr_1fr]">
              {lead.cover && <img src={lead.cover} alt="" loading="lazy" className="aspect-[4/3] w-full rounded-frame object-cover" />}
              <div className="grid content-start gap-2"><h3 className="text-2xl"><Link href={`/news/${lead.slug}`} className="after:absolute after:inset-0 group-hover:text-anor-ink">{lead.title[locale]}</Link></h3><p className="text-ink-2">{lead.summary[locale]}</p></div>
            </article>
            <ul className="mt-6 border-t">{rest.map((a) => <li key={a.id} className="border-b"><Link href={`/news/${a.slug}`} className="flex items-baseline justify-between gap-6 py-4 font-medium hover:text-anor-ink">{a.title[locale]}{a.publishedAt && <time dateTime={a.publishedAt} className="shrink-0 text-sm font-normal text-ink-3">{date(a.publishedAt, locale)}</time>}</Link></li>)}</ul>
          </div>
        )}
        {agents.items.length > 0 && (
          <div>
            <Head title={t.agents} to="/agents" all={t.agentsAll} />
            <ul className="border-t">{agents.items.map((a) => <li key={a.id} className="border-b"><Link href={`/agents/${a.id}`} className="group flex items-center gap-4 py-4"><Avatar src={a.avatar} name={a.name} size={52} /><span className="min-w-0 flex-1"><b className="block truncate font-medium group-hover:text-anor-ink">{a.name}</b><span className="text-sm text-ink-3">{t.listings(a.activeListings)}</span></span><Rating value={a.rating} count={a.reviewCount} /></Link></li>)}</ul>
          </div>
        )}
      </Section>
    </>
  );
}

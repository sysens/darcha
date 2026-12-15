import { ChevronLeft } from 'lucide-react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import type { Article, ArticleCard, Page } from '@shared';
import { ArticleMeta, ArticleRow } from '@/components/content/article-row';
import { alternates, localeOf, type Params } from '@/components/content/page';
import { Link } from '@/components/link';
import { Markdown } from '@/components/markdown';
import { href, type Locale } from '@/i18n';
import { news } from '@/i18n/content';
import { home } from '@/i18n/home';
import { ApiFail } from '@/lib/api';
import { papi } from '@/lib/server';

type Props = { params: Params<{ slug: string }> };
async function load({ params }: Props) {
  const locale = await localeOf(params), { slug } = await params;
  // params URL'dagi kodlangan ko'rinishda keladi; %2F orqali boshqa API yo'liga o'tib ketmasin
  if (!/^[\w-]+$/.test(slug)) notFound();
  try { return { locale, a: await papi<Article>(`/articles/${slug}`, 60) }; } catch (e) { if (e instanceof ApiFail && e.status === 404) notFound(); throw e; }
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { locale, a } = await load(props), title = a.title[locale], description = a.summary[locale];
  return {
    title, description, alternates: alternates(locale, `/news/${a.slug}`),
    openGraph: { type: 'article', siteName: 'Darcha', locale, title, description, publishedTime: a.publishedAt ?? undefined, images: a.cover ? [a.cover] : undefined },
  };
}

export default async function ArticlePage(props: Props) {
  const { locale, a } = await load(props), abs = (path: string) => new URL(path, process.env.PUBLIC_URL ?? 'http://localhost:3000').href;
  const ld = {
    '@context': 'https://schema.org', '@type': 'Article', headline: a.title[locale], description: a.summary[locale], inLanguage: locale,
    ...(a.cover && { image: abs(a.cover) }), ...(a.publishedAt && { datePublished: a.publishedAt }),
    mainEntityOfPage: abs(href(locale, `/news/${a.slug}`)), author: { '@type': 'Organization', name: 'Darcha' }, publisher: { '@type': 'Organization', name: 'Darcha', logo: abs('/icon-512.png') },
  };
  return (
    <div className="wrap py-8 md:py-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, '\\u003c') }} />
      <article className="mx-auto max-w-[45rem]">
        <Link href="/news" className="-ml-1 inline-flex min-h-11 items-center gap-1 font-medium text-ink-2 hover:text-anor-ink"><ChevronLeft size={20} strokeWidth={1.75} aria-hidden />{home[locale].newsAll}</Link>
        <h1 className="mt-4 text-3xl md:text-5xl">{a.title[locale]}</h1>
        <p className="mt-4 mb-5 text-xl text-ink-2">{a.summary[locale]}</p>
        <ArticleMeta a={a} locale={locale} />
        {a.cover && <img src={a.cover} alt="" className="mt-8 aspect-[16/9] w-full rounded-frame object-cover" />}
        <div className="mt-8"><Markdown source={a.body[locale]} /></div>
      </article>
      <Suspense><Related a={a} locale={locale} /></Suspense>
    </div>
  );
}

async function Related({ a, locale }: { a: Article; locale: Locale }) {
  const more = await papi<Page<ArticleCard>>(`/articles?limit=4&category=${a.category}`, 60).catch(() => null); // maqolaning o'zi baribir o'qilsin
  const rest = more?.items.filter((x) => x.id !== a.id).slice(0, 3);
  if (!rest?.length) return null;
  return <section className="mx-auto mt-16 max-w-[45rem]"><h2 className="text-2xl">{news[locale].related}</h2><ul className="mt-5 border-t">{rest.map((x) => <ArticleRow key={x.id} a={x} locale={locale} as="h3" />)}</ul></section>;
}

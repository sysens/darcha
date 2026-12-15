import type { ArticleCard } from '@shared';
import type { Locale } from '@/i18n';
import { news } from '@/i18n/content';
import { thumb } from '@/lib/api';
import { date } from '@/lib/format';
import { Link } from '../link';
import { Badge } from '../ui/misc';

export const ArticleMeta = ({ a, locale }: { a: ArticleCard; locale: Locale }) => (
  <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-ink-3"><Badge>{news[locale].category[a.category]}</Badge>{a.publishedAt && <time dateTime={a.publishedAt}>{date(a.publishedAt, locale)}</time>}</p>
);

/** Maqolalar ro'yxatidagi qator. `as` — sahifadagi sarlavha darajasi. */
export const ArticleRow = ({ a, locale, as: H = 'h2' }: { a: ArticleCard; locale: Locale; as?: 'h2' | 'h3' }) => (
  <li className="group relative grid grid-cols-[6.5rem_minmax(0,1fr)] gap-4 border-b py-5 sm:grid-cols-[13rem_minmax(0,1fr)] sm:gap-6">
    {a.cover ? <img src={thumb(a.cover)} alt="" loading="lazy" className="aspect-[4/3] w-full rounded-pane object-cover" /> : <span className="aspect-[4/3] rounded-pane bg-sunken" />}
    <div className="grid content-start gap-2">
      <H className="text-lg sm:text-xl"><Link href={`/news/${a.slug}`} className="after:absolute after:inset-0 group-hover:text-anor-ink">{a.title[locale]}</Link></H>
      <p className="hidden max-w-prose text-ink-2 sm:block">{a.summary[locale]}</p>
      <ArticleMeta a={a} locale={locale} />
    </div>
  </li>
);

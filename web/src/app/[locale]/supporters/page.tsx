import type { Supporter } from '@shared';
import { DonateForm } from '@/components/content/donate-form';
import { localeOf, pageMeta, type Params } from '@/components/content/page';
import { PageHead } from '@/components/ui/misc';
import { supporters } from '@/i18n/content';
import { price } from '@/lib/format';
import { sapi } from '@/lib/server';

export async function generateMetadata({ params }: { params: Params }) {
  const locale = await localeOf(params);
  return pageMeta(locale, '/supporters', supporters[locale]);
}

export default async function SupportersPage({ params }: { params: Params }) {
  const locale = await localeOf(params), t = supporters[locale], list = await sapi<Supporter[]>('/supporters');
  // Qator oxirigacha va yana kamida bitta o'chiq deraza: 12 soni 2, 3, 4 va 6 ustunga teng bo'linadi.
  const dark = 12 - (list.length % 12);
  return (
    <>
      <div className="wrap py-10 md:py-14">
        <PageHead title={t.title} lead={t.lead} />
        <div className="mt-4 grid gap-x-16 gap-y-8 lg:grid-cols-2">
          <p className="max-w-prose text-lg">{t.fair}</p>
          <section className="rounded-frame border bg-surface p-5 md:p-7"><h2 className="mb-4 text-2xl">{t.formTitle}</h2><DonateForm /></section>
        </div>
      </div>
      <section className="mt-8 bg-facade text-on-facade">
        <div className="wrap pt-14">
          <h2 className="text-3xl md:text-4xl">{list.length ? t.wall : t.first}</h2>
          <p className="mt-3 mb-8 text-on-facade-2">{t.wallLead}</p>
          <ul className="grid grid-cols-2 gap-2.5 rounded-t-pane bg-facade-deep p-3 sm:grid-cols-3 sm:p-4 md:grid-cols-4 lg:grid-cols-6">
            {list.map((s) => (
              <li key={s.id} className="grid aspect-[4/3] content-end rounded-pane bg-lit p-3 text-on-lit">
                <span className="line-clamp-2 font-medium wrap-anywhere">{s.name ?? t.anon}</span><span className="text-sm">{price(s.amount, 'uzs', locale)}</span>
              </li>
            ))}
            {Array.from({ length: dark }, (_, i) => <li key={`d${i}`} aria-hidden className="relative aspect-[4/3] rounded-pane bg-window-off"><span className="absolute inset-y-0 left-1/2 w-[2px] -translate-x-1/2 bg-facade-deep" /></li>)}
          </ul>
        </div>
      </section>
    </>
  );
}

import { HelpSearch } from '@/components/content/help-search';
import { LeadForm } from '@/components/content/lead-form';
import { localeOf, pageMeta, type Params } from '@/components/content/page';
import { PageHead } from '@/components/ui/misc';
import { help } from '@/i18n/content';

export async function generateMetadata({ params }: { params: Params }) {
  const locale = await localeOf(params);
  return pageMeta(locale, '/help', help[locale]);
}

export default async function HelpPage({ params }: { params: Params }) {
  const t = help[await localeOf(params)], total = t.groups.reduce((n, g) => n + g.items.length, 0);
  return (
    <div className="wrap py-10 md:py-14">
      <PageHead title={t.title} lead={t.lead} />
      <HelpSearch groups={t.groups} label={t.search} counts={Array.from({ length: total + 1 }, (_, n) => t.found(n))} none={t.none} noneHint={t.noneHint} toForm={t.toForm} />
      <section id="contact" className="mt-20 grid scroll-mt-20 gap-x-16 gap-y-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
        <div className="grid content-start gap-3"><h2 className="text-3xl">{t.formTitle}</h2><p className="max-w-prose text-ink-2">{t.formLead}</p></div>
        <LeadForm kind="support" commentRequired next={t.next} submit={t.submit} comment={t.comment} commentHint="" />
      </section>
    </div>
  );
}

import { LeadForm } from '@/components/content/lead-form';
import { localeOf, pageMeta, type Params } from '@/components/content/page';
import { Markdown } from '@/components/markdown';
import { PageHead } from '@/components/ui/misc';
import { partners } from '@/i18n/content';

export async function generateMetadata({ params }: { params: Params }) {
  const locale = await localeOf(params);
  return pageMeta(locale, '/partners', partners[locale]);
}

export default async function PartnersPage({ params }: { params: Params }) {
  const t = partners[await localeOf(params)];
  return (
    <div className="wrap py-10 md:py-14">
      <PageHead title={t.title} lead={t.lead} />
      <section className="mt-10">
        <h2 className="text-3xl">{t.whoTitle}</h2>
        <dl className="mt-5 border-t">{t.who.map((x) => <div key={x.name} className="grid gap-x-12 gap-y-1 border-b py-5 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]"><dt className="text-lg font-medium">{x.name}</dt><dd className="max-w-prose text-ink-2">{x.text}</dd></div>)}</dl>
      </section>
      <div className="mt-16 grid gap-x-16 gap-y-12 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <div className="grid content-start gap-10">
          <section><h2 className="text-2xl">{t.rulesTitle}</h2><ul className="mt-4 grid list-disc gap-2 pl-5">{t.rules.map((x) => <li key={x}>{x}</li>)}</ul></section>
          <section><h2 className="text-2xl">{t.soloTitle}</h2><div className="mt-3"><Markdown source={t.solo} /></div></section>
        </div>
        <section><h2 className="mb-6 text-3xl">{t.formTitle}</h2><LeadForm kind="partnership" commentRequired next={t.next} submit={t.submit} comment={t.comment} commentHint={t.commentHint} /></section>
      </div>
    </div>
  );
}

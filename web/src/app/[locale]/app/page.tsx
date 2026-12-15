import { localeOf, pageMeta, type Params } from '@/components/content/page';
import { PageHead } from '@/components/ui/misc';
import { app } from '@/i18n/content';

export async function generateMetadata({ params }: { params: Params }) {
  const locale = await localeOf(params);
  return pageMeta(locale, '/app', app[locale]);
}

export default async function AppPage({ params }: { params: Params }) {
  const t = app[await localeOf(params)];
  return (
    <div className="wrap py-10 md:py-14">
      <PageHead title={t.title} lead={t.lead} />
      <div className="mt-10 grid gap-x-16 gap-y-12 md:grid-cols-2">
        {[t.android, t.ios].map((x) => <section key={x.title}><h2 className="text-2xl">{x.title}</h2><ol className="mt-4 list-inside list-decimal border-t">{x.steps.map((s) => <li key={s} className="border-b py-3.5">{s}</li>)}</ol></section>)}
      </div>
      <section className="mt-14"><h2 className="text-2xl">{t.limitsTitle}</h2><ul className="mt-4 grid max-w-prose list-disc gap-2 pl-5">{t.limits.map((x) => <li key={x}>{x}</li>)}</ul><p className="mt-5 max-w-prose text-ink-2">{t.remove}</p></section>
    </div>
  );
}

import { ConsultForm } from '@/components/content/consult-form';
import { localeOf, pageMeta, type Params } from '@/components/content/page';
import { PageHead } from '@/components/ui/misc';
import { consultation } from '@/i18n/content';

export async function generateMetadata({ params }: { params: Params }) {
  const locale = await localeOf(params);
  return pageMeta(locale, '/consultation', consultation[locale]);
}

export default async function ConsultationPage({ params }: { params: Params }) {
  const t = consultation[await localeOf(params)];
  return (
    <div className="wrap py-10 md:py-14">
      <PageHead title={t.title} lead={t.lead} />
      <div className="mt-4 grid gap-x-16 gap-y-12 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <ConsultForm />
        <div className="grid content-start gap-8">
          <section><h2 className="text-2xl">{t.canTitle}</h2><ul className="mt-4 border-t">{t.can.map((x) => <li key={x} className="border-b py-3">{x}</li>)}</ul></section>
          <section><h2 className="text-2xl">{t.cantTitle}</h2><p className="mt-3 max-w-prose text-ink-2">{t.cant}</p></section>
        </div>
      </div>
    </div>
  );
}

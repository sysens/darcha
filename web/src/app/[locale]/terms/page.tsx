import { TriangleAlert } from 'lucide-react';
import { localeOf, pageMeta, type Params } from '@/components/content/page';
import { Markdown } from '@/components/markdown';
import { terms } from '@/i18n/content';

export async function generateMetadata({ params }: { params: Params }) {
  const locale = await localeOf(params);
  return pageMeta(locale, '/terms', terms[locale]);
}

export default async function TermsPage({ params }: { params: Params }) {
  const t = terms[await localeOf(params)];
  return (
    <div className="wrap py-10 md:py-14">
      <div className="mx-auto max-w-[45rem]">
        <h1 className="text-3xl md:text-4xl">{t.title}</h1>
        <div role="note" className="mt-6 flex gap-3 rounded-frame bg-err-soft p-4 text-err md:p-5"><TriangleAlert size={20} strokeWidth={1.75} aria-hidden className="mt-0.5 shrink-0" /><p><b className="font-semibold">{t.draftTitle}.</b> {t.draft}</p></div>
        <Markdown source={t.body} />
      </div>
    </div>
  );
}

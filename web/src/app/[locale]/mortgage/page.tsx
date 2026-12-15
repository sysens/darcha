import { parseCalc } from '@/components/content/calc';
import { MortgageCalc } from '@/components/content/mortgage-calc';
import { localeOf, pageMeta, type Params, type Search } from '@/components/content/page';
import { PageHead } from '@/components/ui/misc';
import { mortgage } from '@/i18n/content';

export async function generateMetadata({ params }: { params: Params }) {
  const locale = await localeOf(params);
  return pageMeta(locale, '/mortgage', mortgage[locale]);
}

export default async function MortgagePage({ params, searchParams }: { params: Params; searchParams: Search }) {
  const t = mortgage[await localeOf(params)];
  return <div className="wrap py-10 md:py-14"><PageHead title={t.title} lead={t.lead} /><MortgageCalc initial={parseCalc(await searchParams)} /></div>;
}

import type { Plan, PromoProduct } from '@shared';
import { type AccountProps, enter, titled } from '@/components/account/page';
import { PlanTable } from '@/components/account/plan-table';
import { PageHead } from '@/components/ui/misc';
import { papi } from '@/lib/server';

export const generateMetadata = titled((t) => t.plans);

export default async function Plans({ params }: AccountProps) {
  const { me, t } = await enter(params, '/account/plans');
  const { plans } = await papi<{ promos: PromoProduct[]; plans: Plan[] }>('/prices');
  return <><PageHead title={t.nav.plans} lead={t.plans.lead} /><PlanTable plans={plans} me={me} /></>;
}

import type { AgentClient } from '@shared';
import { AgentOnly } from '@/components/account/agent-only';
import { Clients } from '@/components/account/clients';
import { type AccountProps, enter, titled } from '@/components/account/page';
import { PageHead } from '@/components/ui/misc';
import { sapi } from '@/lib/server';

export const generateMetadata = titled((t) => t.clients);

export default async function ClientsPage({ params }: AccountProps) {
  const { locale, me, t } = await enter(params, '/account/clients');
  if (me.role === 'user') return <><PageHead title={t.nav.clients} /><AgentOnly locale={locale} /></>;
  return <Clients list={await sapi<AgentClient[]>('/me/clients')} />;
}

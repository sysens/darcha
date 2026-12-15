import type { SessionInfo } from '@shared';
import { type AccountProps, enter, titled } from '@/components/account/page';
import { Sessions } from '@/components/account/sessions';
import { TwoFactor } from '@/components/account/two-factor';
import { PageHead } from '@/components/ui/misc';
import { sapi } from '@/lib/server';

export const generateMetadata = titled((t) => t.security);

export default async function Security({ params }: AccountProps) {
  const { me, t } = await enter(params, '/account/security');
  return <><PageHead title={t.nav.security} /><TwoFactor initial={me.twoFactor} phone={me.phone} /><Sessions list={await sapi<SessionInfo[]>('/me/sessions')} /></>;
}

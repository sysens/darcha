import type { Locale } from '@/i18n';
import { account } from '@/i18n/account';
import { ButtonLink } from '../ui/button';
import { Empty } from '../ui/misc';

export function AgentOnly({ locale }: { locale: Locale }) {
  const t = account[locale].agentOnly;
  return <Empty title={t.title} hint={t.hint}><ButtonLink href="/account/profile">{t.cta}</ButtonLink></Empty>;
}

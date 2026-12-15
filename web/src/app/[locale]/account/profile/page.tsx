import { type AccountProps, enter, titled } from '@/components/account/page';
import { AvatarField, ProfileForm } from '@/components/account/profile-form';
import { PageHead } from '@/components/ui/misc';
import { ButtonLink } from '@/components/ui/button';

export const generateMetadata = titled((t) => t.profile);

export default async function Profile({ params }: AccountProps) {
  const { me, t } = await enter(params, '/account/profile');
  return (
    <>
      <PageHead title={t.nav.profile}><ButtonLink href={`/agents/${me.id}`} kind="outline">{t.profile.view}</ButtonLink></PageHead>
      <div className="grid max-w-xl gap-8"><AvatarField me={me} /><ProfileForm me={me} /></div>
    </>
  );
}

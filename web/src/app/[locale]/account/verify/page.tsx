import type { LucideIcon } from 'lucide-react';
import { BadgeCheck, CircleX, Hourglass } from 'lucide-react';
import type { Verification } from '@shared';
import { type AccountProps, enter, titled } from '@/components/account/page';
import { VerifyForm } from '@/components/account/verify-form';
import { PageHead } from '@/components/ui/misc';
import { date } from '@/lib/format';
import { sapi } from '@/lib/server';

export const generateMetadata = titled((t) => t.verify);

const State = ({ I, tone, title, lines }: { I: LucideIcon; tone: string; title: string; lines: string[] }) => (
  <div className="flex max-w-xl items-start gap-4">
    <span className={`grid size-11 shrink-0 place-items-center rounded-control ${tone}`}><I size={20} strokeWidth={1.75} aria-hidden /></span>
    <div className="grid min-w-0 gap-1 break-words"><h2 className="text-xl">{title}</h2>{lines.map((x) => <p key={x} className="text-ink-2">{x}</p>)}</div>
  </div>
);

export default async function Verify({ params }: AccountProps) {
  const { locale, me, t: { nav, verify: t } } = await enter(params, '/account/verify');
  const v = await sapi<Verification | null>('/me/verification');
  return (
    <>
      <PageHead title={nav.verify} lead={t.lead} />
      {me.verified ? <State I={BadgeCheck} tone="bg-ok-soft text-ok-ink" title={t.verified} lines={[t.verifiedHint]} />
        : v?.status === 'pending' ? <State I={Hourglass} tone="bg-sunken text-ink-2" title={t.pending} lines={[t.pendingHint(date(v.createdAt, locale))]} />
        : (
          <div className="grid gap-8">
            {v?.status === 'rejected' && <State I={CircleX} tone="bg-err-soft text-err" title={t.rejected} lines={[...(v.note ? [t.note(v.note)] : []), t.rejectedHint]} />}
            <VerifyForm />
          </div>
        )}
    </>
  );
}

import { LockKeyhole, Phone } from 'lucide-react';
import Form from 'next/form';
import type { Lead, Page } from '@shared';
import { AgentOnly } from '@/components/account/agent-only';
import { LeadPlace, RegionSelect } from '@/components/account/lead-place';
import { type AccountProps, enter, pageOf, titled } from '@/components/account/page';
import { Button, buttonClass, ButtonLink } from '@/components/ui/button';
import { Select } from '@/components/ui/field';
import { Empty, PageHead, Pagination } from '@/components/ui/misc';
import { href } from '@/i18n';
import { common } from '@/i18n/common';
import { date, phone, price } from '@/lib/format';
import { sapi } from '@/lib/server';

const PATH = '/account/leads';
export const generateMetadata = titled((t) => t.leads);

export default async function Leads({ params, searchParams }: AccountProps) {
  const { locale, me, t: { nav, leads: t } } = await enter(params, PATH), c = common[locale];
  if (me.role === 'user') return <><PageHead title={nav.leads} /><AgentOnly locale={locale} /></>;
  const sp = await searchParams, filter = new URLSearchParams();
  if (sp.kind === 'mortgage' || sp.kind === 'consultation') filter.set('kind', sp.kind);
  if (/^\d{1,6}$/.test(String(sp.region))) filter.set('region', String(sp.region));
  const to = (n: number) => `?${new URLSearchParams([...filter, ['page', String(n)]])}`;
  const list = await sapi<Page<Lead>>(`/me/leads${to(pageOf(sp.page))}`);
  return (
    <>
      <PageHead title={nav.leads} lead={t.lead} />
      {!me.plan && (
        <div className="mb-6 flex flex-wrap items-center gap-x-6 gap-y-3 rounded-frame bg-lit p-4 text-on-lit md:p-5">
          <LockKeyhole size={20} strokeWidth={1.75} aria-hidden className="shrink-0" /><p className="min-w-0 flex-1 basis-60"><b className="block font-medium">{t.locked}</b>{t.lockedHint}</p><ButtonLink href="/account/plans">{nav.plans}</ButtonLink>
        </div>
      )}
      <Form action={href(locale, PATH)} className="mb-6 grid items-end gap-3 sm:grid-cols-[1fr_1fr_auto]">
        <Select key={`k${filter.get('kind')}`} name="kind" label={t.kind} defaultValue={filter.get('kind') ?? ''}><option value="">{c.action.all}</option><option value="mortgage">{t.kinds.mortgage}</option><option value="consultation">{t.kinds.consultation}</option></Select>
        <RegionSelect key={`r${filter.get('region')}`} label={t.region} any={t.anyRegion} value={filter.get('region') ?? ''} />
        <Button type="submit" kind="secondary">{c.action.apply}</Button>
      </Form>
      {list.items.length ? (
        <ul className="border-t">
          {list.items.map((l) => (
            <li key={l.id} className="grid gap-x-6 gap-y-3 border-b py-4 md:grid-cols-[minmax(0,1fr)_auto] md:items-center">
              <div className="min-w-0 break-words">
                <h2 className="font-sans text-lg font-medium tracking-normal">{l.name}</h2>
                <p className="text-ink-2">{[t.kinds[l.kind as keyof typeof t.kinds], l.intent && c.intent[l.intent], l.propertyType && c.type[l.propertyType]].filter(Boolean).join(', ')}</p>
                <LeadPlace regionId={l.regionId} districtId={l.districtId} />
                {l.amount != null && <p className="text-ink-2">{t.budget(price(l.amount, l.currency, locale))}</p>}
                {l.downPayment != null && <p className="text-ink-2">{t.down(l.downPayment)}</p>}
                {l.comment && <p className="mt-1 whitespace-pre-line">{l.comment}</p>}
                <time dateTime={l.createdAt} className="mt-1 block text-sm text-ink-3">{date(l.createdAt, locale)}</time>
              </div>
              {/* Faol tarif bo'lmasa, API raqamni yulduzchalar bilan yashirib beradi. */}
              {l.phone.includes('*') ? <p className="text-ink-2">{l.phone}<span className="block text-sm text-ink-3">{t.lockedPhone}</span></p>
                : <a href={`tel:${l.phone}`} aria-label={t.call(l.name)} className={buttonClass({ kind: 'secondary', className: 'justify-self-start' })}><Phone size={20} strokeWidth={1.75} aria-hidden />{phone(l.phone)}</a>}
            </li>
          ))}
        </ul>
      ) : <Empty title={t.empty} hint={t.emptyHint}>{filter.size > 0 && <ButtonLink href={PATH} kind="outline">{c.action.reset}</ButtonLink>}</Empty>}
      <Pagination {...list} locale={locale} to={(n) => PATH + to(n)} />
    </>
  );
}

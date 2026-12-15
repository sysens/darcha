'use client';
import { useState } from 'react';
import { LEAD_INTENTS, type LeadIntent, PROPERTY_TYPES } from '@shared';
import { common } from '@/i18n/common';
import { consultation } from '@/i18n/content';
import { useLocale } from '../link';
import { useGeo } from '../providers';
import { Choice, Input, Select } from '../ui/field';
import { LeadForm } from './lead-form';

export function ConsultForm() {
  const locale = useLocale(), t = consultation[locale], c = common[locale], geo = useGeo();
  const [intent, setIntent] = useState<LeadIntent>('buy');
  const [region, setRegion] = useState('');
  const districts = geo.find((r) => String(r.id) === region)?.districts;
  return (
    <LeadForm kind="consultation" share next={t.next} submit={t.submit} comment={t.comment} commentHint={t.commentHint}
      data={(f) => {
        const n = (k: string) => Number(String(f.get(k) ?? '').replace(/\D/g, '')) || null;
        return { intent, propertyType: f.get('propertyType') || null, regionId: n('regionId'), districtId: n('districtId'), amount: n('amount'), currency: f.get('currency') };
      }}
      fields={(errors) => (
        <>
          <Choice legend={t.intent} name="intent" value={intent} onChange={setIntent} options={LEAD_INTENTS.map((value) => ({ value, label: c.intent[value] }))} />
          <div className="grid gap-5 sm:grid-cols-2">
            <Select label={t.type} name="propertyType" defaultValue=""><option value="">{t.unsure}</option>{PROPERTY_TYPES.map((x) => <option key={x} value={x}>{c.type[x]}</option>)}</Select>
            <div className="grid grid-cols-[1fr_auto] gap-2">
              <Input label={t.budget} name="amount" inputMode="numeric" maxLength={17} autoComplete="off" error={errors.amount} />
              <Select label={t.currency} name="currency" defaultValue="uzs"><option value="uzs">{c.sum}</option><option value="usd">{t.usd}</option></Select>
            </div>
            <Select label={t.region} name="regionId" value={region} error={errors.regionId} onChange={(e) => setRegion(e.target.value)}><option value="">{t.unsure}</option>{geo.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}</Select>
            <Select key={region} label={t.district} name="districtId" defaultValue="" disabled={!districts} error={errors.districtId}><option value="">{t.anyDistrict}</option>{districts?.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}</Select>
          </div>
        </>
      )} />
  );
}

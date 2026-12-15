'use client';
import { useGeo, usePlace } from '../providers';
import { Select } from '../ui/field';

// Hudud nomlari klient kontekstida turadi, shu ikki bo'lak shuning uchun serverdan ajratilgan.
export function LeadPlace({ regionId, districtId }: { regionId: number | null; districtId: number | null }) {
  const place = usePlace(regionId ?? 0, districtId);
  return place && <p className="text-ink-2">{place}</p>;
}
export function RegionSelect({ label, any, value }: { label: string; any: string; value: string }) {
  return <Select name="region" label={label} defaultValue={value}><option value="">{any}</option>{useGeo().map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}</Select>;
}

'use client';
import type { ListingQuery } from '@shared';
import { search } from '@/i18n/search';
import { useLocale } from '../link';
import { useGeo } from '../providers';
import { ButtonLink } from '../ui/button';
import { Empty } from '../ui/misc';
import { filterLabel } from './labels';
import { activeFilters, change, type FilterKey, searchPath, type View } from './logic';

/** Bo'sh natija. `best` — olib tashlansa eng ko'p e'lon ochadigan filtr (server haqiqiy sonni sanab beradi). */
export function NoResults({ q, view, best }: { q: ListingQuery; view: View; best: { key: FilterKey; total: number } | null }) {
  const locale = useLocale(), t = search[locale], geo = useGeo(), name = best && filterLabel(best.key, q, locale, geo);
  const patch = activeFilters(q).find((f) => f.key === best?.key)?.patch; // qiymati undefined kalitlar serverdan klientga yetib kelmaydi, shuning uchun shu yerda tuziladi
  return (
    <div className="wrap-anywhere">
      <Empty title={t.empty.title} hint={best ? t.empty.drop(name!, best.total) : t.empty.hint}>
        {patch && <ButtonLink href={searchPath(change(q, patch), view)} scroll={false} className="h-auto! min-h-11 max-w-full py-2 whitespace-normal!">{t.empty.dropButton(name!)}</ButtonLink>}
        <ButtonLink href={searchPath({}, view)} kind="outline">{t.chip.clear}</ButtonLink>
      </Empty>
    </div>
  );
}

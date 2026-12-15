'use client';
import { home } from '@/i18n/home';
import { num } from '@/lib/format';
import { Link, useLocale } from '../link';
import { useGeo } from '../providers';
import { homesPath } from '../search/logic';

/** Hududlar: shrift o'lchami e'lonlar soniga bog'liq. */
function Names({ title, items }: { title: string; items: { id: number; name: string; n: number; to: string }[] }) {
  const max = Math.max(1, ...items.map((x) => x.n));
  return (
    <div>
      <h3 className="mb-4 font-sans text-base font-medium tracking-normal text-ink-3">{title}</h3>
      <ul className="flex flex-wrap items-baseline gap-x-6 gap-y-1">
        {items.filter((x) => x.n > 0).sort((a, b) => a.name.localeCompare(b.name)).map((x) => (
          <li key={x.id}><Link href={x.to} className="inline-block min-h-11 py-1 font-display font-semibold tracking-tight transition-colors duration-150 hover:text-anor-ink" style={{ fontSize: `min(${1.05 + 1.15 * Math.sqrt(x.n / max)}rem, 9vw)` }}>{x.name}<span className="ml-1.5 font-sans text-sm font-normal tracking-normal text-ink-3">{num(x.n)}</span></Link></li>
        ))}
      </ul>
    </div>
  );
}
export function Places({ byDistrict, byRegion }: { byDistrict: Record<string, number>; byRegion: Record<string, number> }) {
  const t = home[useLocale()], geo = useGeo(), city = geo[0];
  return (
    <section className="wrap mt-20">
      <h2 className="text-3xl md:text-4xl">{t.places}</h2><p className="mt-2 text-ink-2">{t.placesLead}</p>
      <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-2 lg:gap-16">
        {city && <Names title={t.tashkent} items={city.districts.map((d) => ({ id: d.id, name: d.name.replace(/ tumani$| район$| district$/i, ''), n: byDistrict[d.id] ?? 0, to: homesPath({ region: city, district: d }) }))} />}
        <Names title={t.regions} items={geo.slice(1).map((r) => ({ id: r.id, name: r.name.replace(/ viloyati$| область$| region$| Respublikasi$|^Республика |^Republic of /i, ''), n: byRegion[r.id] ?? 0, to: homesPath({ region: r }) }))} />
      </div>
    </section>
  );
}

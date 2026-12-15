import type { Locale, Region } from '@shared';

export interface GeoItem { id: number; slug: string; name: string; lat: number; lng: number }
export interface GeoRegion extends GeoItem { districts: GeoItem[] }

/** Faqat joriy tildagi nomlar: klientga uch tildagi ro'yxat yuborilmaydi. Server ham chaqirgani uchun providers.tsx ('use client') da emas. */
export const localizeGeo = (geo: Region[], l: Locale): GeoRegion[] =>
  geo.map(({ id, slug, name, lat, lng, districts }) => ({ id, slug, name: name[l], lat, lng, districts: districts.map((d) => ({ id: d.id, slug: d.slug, name: d.name[l], lat: d.lat, lng: d.lng })) }));

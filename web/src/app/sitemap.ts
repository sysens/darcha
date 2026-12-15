import type { MetadataRoute } from 'next';
import { connection } from 'next/server';
import { href } from '@/i18n';
import { homesPath } from '@/components/search/logic';
import { getGeo, papi } from '@/lib/server';

const STATIC = ['/', '/search', '/homes', '/mortgage', '/consultation', '/news', '/agents', '/supporters', '/partners', '/help', '/terms', '/app'];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection(); // yig'ish paytida API ham, PUBLIC_URL ham yo'q
  const geo = await getGeo();
  const places = geo.flatMap((region) => [homesPath({ region }), ...region.districts.map((district) => homesPath({ region, district }))]);
  const { listings, articles } = await papi<{ listings: { id: number; updatedAt: string }[]; articles: { slug: string; updatedAt: string }[] }>('/sitemap', 3600);
  const base = process.env.PUBLIC_URL ?? 'http://localhost:3000', abs = (path: string) => new URL(path, base).href;
  const entry = (path: string, lastModified?: string) =>
    ({ url: abs(path), lastModified, alternates: { languages: { uz: abs(path), ru: abs(href('ru', path)), en: abs(href('en', path)), 'x-default': abs(path) } } });
  return [...[...STATIC, ...places].map((p) => entry(p)), ...articles.map((a) => entry(`/news/${a.slug}`, a.updatedAt)), ...listings.map((l) => entry(`/listing/${l.id}`, l.updatedAt))];
}

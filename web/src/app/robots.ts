import type { MetadataRoute } from 'next';
import { connection } from 'next/server';
import { href, LOCALES } from '@/i18n';

export default async function robots(): Promise<MetadataRoute.Robots> {
  await connection(); // PUBLIC_URL obraz yig'ilganda emas, ishga tushganda ma'lum bo'ladi
  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/api/', ...LOCALES.flatMap((l) => ['/account', '/admin', '/login', '/payment'].map((p) => href(l, p)))] },
    sitemap: new URL('/sitemap.xml', process.env.PUBLIC_URL ?? 'http://localhost:3000').href,
  };
}

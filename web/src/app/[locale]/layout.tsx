import type { Metadata, Viewport } from 'next';
import { Geologica, Golos_Text } from 'next/font/google';
import { cookies } from 'next/headers';
import { notFound } from 'next/navigation';
import { type ReactNode, Suspense } from 'react';
import { Footer } from '@/components/footer';
import { Header, MobileNav } from '@/components/header';
import { Providers } from '@/components/providers';
import { isLocale } from '@/i18n';
import { common } from '@/i18n/common';
import { localizeGeo } from '@/lib/geo';
import { getGeo, getMe } from '@/lib/server';
import '../globals.css';

const display = Geologica({ subsets: ['latin', 'latin-ext', 'cyrillic'], variable: '--font-geologica' });
const sans = Golos_Text({ subsets: ['latin', 'latin-ext', 'cyrillic'], variable: '--font-golos' });

export const viewport: Viewport = { themeColor: [{ media: '(prefers-color-scheme: light)', color: '#faf7fb' }, { media: '(prefers-color-scheme: dark)', color: '#17111a' }] };

/** `DEMO_MODE=1`: kalitlarsiz namuna sayt. Belgi har sahifada, qidiruv tizimlari indekslamaydi. */
const demo = () => process.env.DEMO_MODE === '1';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = common[locale];
  return { metadataBase: new URL(process.env.PUBLIC_URL ?? 'http://localhost:3000'), title: { default: `Darcha — ${t.tagline}`, template: '%s — Darcha' }, description: t.tagline, openGraph: { siteName: 'Darcha', type: 'website', locale }, icons: { icon: '/icon.svg', apple: '/apple-touch-icon.png' }, ...(demo() && { robots: { index: false, follow: false } }) };
}

export default async function Layout({ children, params }: { children: ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const [me, geo, jar] = await Promise.all([getMe(), getGeo(), cookies()]);
  const theme = jar.get('theme')?.value === 'dark' ? 'dark' : 'light';
  return (
    <html lang={locale} data-theme={theme} className={`${display.variable} ${sans.variable}`}>
      <body className="flex min-h-dvh flex-col">
        <Providers geo={localizeGeo(geo, locale)} me={me}>
          {demo() && <p role="note" className="bg-lit px-4 py-1.5 text-center text-sm font-medium text-on-lit">{common[locale].demo}</p>}
          <Suspense><Header theme={theme} /></Suspense>
          <main id="main" className="flex-1">{children}</main>
          <Footer locale={locale} />
          <MobileNav />
        </Providers>
      </body>
    </html>
  );
}

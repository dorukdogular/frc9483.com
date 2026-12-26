import { Anta } from 'next/font/google'
import localFont from 'next/font/local'
import { notFound } from 'next/navigation'
import type { Metadata, Viewport } from 'next'
import type { ReactNode } from 'react'
import { SpeedInsights } from '@vercel/speed-insights/next'
import { Analytics } from '@vercel/analytics/next'

import { JsonLd } from '@/components/site/JsonLd'
import { SiteFooter } from '@/components/site/SiteFooter'
import { SiteNav } from '@/components/site/SiteNav'
import { isLocale, locales } from '@/i18n/config'
import { getT, global } from '@/lib/payload'
import { SITE_URL } from '@/lib/seo'

import '../globals.css'

/* FRC 9483 design system: Anta (Google Fonts, Regular only) is the display and body face. */
const anta = Anta({ subsets: ['latin', 'latin-ext'], weight: '400', variable: '--font-anta' })
/* Wordmark: A4 SPEED Bold from the design system (a free-for-personal-use font; the team holds/arranges the commercial license). */
const a4speed = localFont({ src: '../../../fonts/A4SPEED-Bold.ttf', weight: '700', variable: '--font-a4speed' })

export const viewport: Viewport = { themeColor: '#000000' }

export const generateStaticParams = () => locales.map((locale) => ({ locale }))

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  const s = await global('site-settings', locale)
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: s.siteName, template: '%s · FRC#9483' },
    description: s.description ?? undefined,
    applicationName: s.siteName,
    verification: {
      google: token(s.verification?.google),
      other: token(s.verification?.bing) ? { 'msvalidate.01': token(s.verification?.bing)! } : undefined,
    },
  }
}

/** The panel accepts the bare code or the whole <meta …> tag the search console shows. */
const token = (v: string | null | undefined) => v?.match(/content=["']([^"']+)/)?.[1] ?? (v?.trim() || undefined)

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const [s, d] = await Promise.all([global('site-settings', locale), getT(locale)])
  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'SportsTeam',
      name: s.siteName,
      alternateName: [s.teamName, 'FRC 9483'],
      sport: 'FIRST Robotics Competition',
      url: `${SITE_URL}/${locale}`,
      logo: `${SITE_URL}/apple-icon.png`,
      email: s.email ?? undefined,
      sameAs: s.socials?.map((x) => x.url),
    },
    { '@context': 'https://schema.org', '@type': 'WebSite', name: s.siteName, url: `${SITE_URL}/${locale}`, inLanguage: locale },
  ]
  return (
    <html lang={locale} className={`${anta.variable} ${a4speed.variable}`}>
      <body className="flex min-h-dvh flex-col">
        <JsonLd data={jsonLd} />
        <a href="#content" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-white focus:px-4 focus:py-3 focus:text-black">{d.skipToContent}</a>
        <SiteNav locale={locale} />
        <main id="content" className="grow">{children}</main>
        <SiteFooter locale={locale} />
        <SpeedInsights />
        <Analytics />
      </body>
    </html>
  )
}

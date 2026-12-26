import type { Metadata } from 'next'

import { locales, type Locale, type PageSlug } from '@/i18n/config'
import type { Media } from '@/payload-types'

import { autoPageSeo, TITLE_SUFFIX } from './auto-seo'
import { getPage, global, mediaUrl, payload } from './payload'
import { SITE_URL } from './url'

export { SITE_URL, TITLE_SUFFIX }

/** Absolute URL for a stored media file. */
export const abs = (m: number | Media | null | undefined) => {
  const u = mediaUrl(m)
  return u ? new URL(u, SITE_URL).toString() : undefined
}

export const pathFor = (locale: Locale, slug: string, rest = '') =>
  `/${locale}${slug && slug !== 'home' ? `/${slug}` : ''}${rest}`

/** canonical + hreflang for a path that exists in every locale */
const alternates = (locale: Locale, path: (l: Locale) => string): Metadata['alternates'] => ({
  canonical: path(locale),
  languages: { ...Object.fromEntries(locales.map((l) => [l, path(l)])), 'x-default': path('tr') },
})

type Entry = { title: string; description?: string; image?: Media | number | null; path: (l: Locale) => string; noIndex?: boolean; absoluteTitle?: boolean; type?: 'website' | 'article'; publishedTime?: string; modifiedTime?: string; ogDescription?: string }

export async function buildMetadata(locale: Locale, e: Entry): Promise<Metadata> {
  const s = await global('site-settings', locale)
  const description = e.description || s.description || undefined
  const media = abs(e.image) ? (e.image as Media) : (s.ogImage as Media | null | undefined)
  const url = abs(media)
  const image = url ? { url, width: media?.width ?? undefined, height: media?.height ?? undefined, alt: media?.alt ?? e.title } : undefined
  return {
    title: e.absoluteTitle ? { absolute: e.title } : e.title,
    description,
    alternates: alternates(locale, e.path),
    robots: e.noIndex
      ? { index: false, follow: false }
      : { index: true, follow: true, googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1, 'max-video-preview': -1 } },
    openGraph: {
      ...(e.type === 'article'
        ? { type: 'article' as const, publishedTime: e.publishedTime, modifiedTime: e.modifiedTime }
        : { type: 'website' as const }),
      title: e.title,
      description: e.ogDescription || description,
      url: e.path(locale),
      siteName: s.siteName,
      locale: locale === 'tr' ? 'tr_TR' : 'en_US',
      alternateLocale: locale === 'tr' ? 'en_US' : 'tr_TR',
      images: image ? [image] : undefined,
    },
    twitter: { card: image ? 'summary_large_image' : 'summary', title: e.title, description: e.ogDescription || description, images: image ? [image] : undefined },
  }
}

/** generateMetadata for a plain route backed by a Pages entry: empty SEO fields are filled automatically. */
export async function pageMetadata(locale: Locale, slug: PageSlug | (string & {})): Promise<Metadata> {
  const p = await getPage(slug, locale)
  const auto = await autoPageSeo(await payload(), locale, { slug, heading: p.heading, intro: p.intro, body: p.body })
  return buildMetadata(locale, {
    title: p.seo?.title || auto.title,
    description: p.seo?.description || auto.description,
    image: p.seo?.image || auto.image,
    noIndex: p.seo?.noIndex ?? false,
    // the home page is titled with the site name alone; every other page gets "Heading · FRC#9483"
    absoluteTitle: slug === 'home',
    path: (l) => pathFor(l, slug),
  })
}

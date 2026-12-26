/**
 * The automatic title, description and share image of a page, post or robot: what the site uses when the
 * panel's SEO fields are left empty. The same functions feed the pages, llms.txt and the panel preview.
 * Takes a Payload instance, so payload.config can use it without importing itself.
 */
import type { Payload } from 'payload'

import { pageHeadingDefaults, uiDefaults, type Locale, type PageSlug } from '@/i18n/config'
import type { Media, Post, Robot } from '@/payload-types'

import { lexicalText, snippet } from './text'

export const TITLE_SUFFIX = ' · FRC#9483'

export type AutoSeo = { title: string; description?: string; image?: Media | number | null }

export const postSeo = (p: Pick<Post, 'title' | 'excerpt' | 'content' | 'cover'>): AutoSeo => ({
  title: p.title,
  description: p.excerpt || snippet(lexicalText(p.content)) || undefined,
  image: p.cover,
})

export function robotSeo(r: Pick<Robot, 'name' | 'season' | 'game' | 'offSeason' | 'awards' | 'image'>, locale: Locale): AutoSeo {
  const game = r.game ? ` (${r.game})` : ''
  const intro =
    locale === 'tr'
      ? `${r.name}, FRC 9483 Overcharge takımının ${r.season} ${r.offSeason ? 'sezon dışı ' : ''}robotu${game}.`
      : `${r.name} is the ${r.season} ${r.offSeason ? 'off-season ' : ''}robot of FRC team 9483 Overcharge${game}.`
  const awards = [...new Set(r.awards?.map((a) => a.title))].join(', ')
  return {
    title: `${r.name} · ${r.season}`,
    description: snippet(awards ? `${intro} ${locale === 'tr' ? 'Ödüller' : 'Awards'}: ${awards}.` : intro),
    image: r.image,
  }
}

export const pageHeading = (slug: string, locale: Locale, p?: { heading?: string | null; title?: string | null }) =>
  p?.heading || p?.title || pageHeadingDefaults[locale][slug as PageSlug] || slug

const sentence = (label: string, items: (string | null | undefined)[]) => {
  const list = [...new Set(items.filter(Boolean))].join(', ')
  return list ? snippet(`${label}: ${list}.`) : undefined
}

/** Description and image built from what the page actually shows. */
async function fromContent(payload: Payload, slug: string, locale: Locale, body: unknown): Promise<Omit<AutoSeo, 'title'>> {
  const tr = locale === 'tr'
  const find = async <T>(collection: string, sort: string, where?: object) =>
    (await payload.find({ collection: collection as never, locale, depth: 1, limit: 30, sort, where: where as never })).docs as T[]
  const g = async <T>(s: string) => (await payload.findGlobal({ slug: s as never, locale, depth: 1 })) as T

  switch (slug) {
    case 'home':
      return { image: (await g<{ heroImage?: Media }>('home')).heroImage }
    case 'about': {
      const a = await g<{ lead?: string; heroImage?: Media }>('about')
      return { description: a.lead ? snippet(a.lead) : undefined, image: a.heroImage }
    }
    case 'robots': {
      const robots = await find<Robot>('robots', '-season')
      return { description: sentence(tr ? 'FRC 9483 Overcharge robotları' : 'Robots of FRC 9483 Overcharge', robots.map((r) => `${r.name} (${r.season})`)), image: robots[0]?.image }
    }
    case 'awards': {
      const robots = await find<Robot>('robots', '-season')
      return { description: sentence(tr ? 'FRC 9483 ödülleri' : 'FRC 9483 awards', robots.flatMap((r) => (r.awards ?? []).map((a) => `${r.season} ${a.title}`))) }
    }
    case 'sponsors':
      return { description: sentence(tr ? "FRC 9483'ü destekleyen sponsorlar" : 'Sponsors of FRC 9483', (await find<{ name: string }>('sponsors', 'order', { status: { not_equals: 'past' } })).map((s) => s.name)) }
    case 'resources':
      return { description: sentence(tr ? 'FRC 9483 kaynakları' : 'FRC 9483 resources', ((await g<{ links?: { label: string }[] }>('resources')).links ?? []).map((l) => l.label)) }
    case 'gallery': {
      const images = await find<{ caption?: string; image?: Media }>('gallery-images', 'order')
      return { description: sentence(tr ? 'FRC 9483 fotoğraf galerisi' : 'FRC 9483 photo gallery', images.map((i) => i.caption)), image: images[0]?.image }
    }
    case 'blog':
      return { description: sentence(tr ? 'FRC 9483 blog' : 'FRC 9483 blog', (await find<Post>('posts', '-date', { _status: { equals: 'published' } })).map((p) => p.title)) }
    case 'shop':
      return { description: sentence(tr ? 'FRC 9483 mağazası' : 'FRC 9483 shop', (await find<{ name: string }>('products', '-createdAt')).map((p) => p.name)) }
    case 'join':
    case 'contact': {
      const ui = await g<Record<string, string | null | undefined>>('ui-text')
      const key = slug === 'join' ? 'joinIntro' : 'contactIntro'
      return { description: ui[key] || uiDefaults[locale][key] }
    }
    default:
      return { description: snippet(lexicalText(body)) || undefined }
  }
}

export async function autoPageSeo(
  payload: Payload,
  locale: Locale,
  p: { slug: string; heading?: string | null; title?: string | null; intro?: string | null; body?: unknown },
): Promise<AutoSeo> {
  const content = await fromContent(payload, p.slug, locale, p.body)
  const title = p.slug === 'home' ? (await payload.findGlobal({ slug: 'site-settings', locale })).siteName : pageHeading(p.slug, locale, p)
  return { title, image: content.image, description: (p.intro ? snippet(p.intro) : undefined) || content.description }
}

/** Address of a document's page on the site, or null when it has none. */
export function sitePath(collection: string, doc: Record<string, unknown>, locale: string) {
  const slug = typeof doc.slug === 'string' ? doc.slug : ''
  if (!slug) return null
  if (collection === 'pages') return `/${locale}${slug === 'home' ? '' : `/${slug}`}`
  if (collection === 'posts') return `/${locale}/blog/${slug}`
  if (collection === 'robots') return `/${locale}/robots/${slug}`
  return null
}

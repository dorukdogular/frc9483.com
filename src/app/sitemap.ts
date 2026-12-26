import type { MetadataRoute } from 'next'

import { locales, pageSlugs, type Locale } from '@/i18n/config'
import { closedPaths, payload } from '@/lib/payload'
import { abs, pathFor, SITE_URL } from '@/lib/seo'
import type { Media } from '@/payload-types'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const p = await payload()
  const [pages, robots, posts, closed] = await Promise.all([
    p.find({ collection: 'pages', limit: 100, depth: 0, pagination: false, select: { slug: true, seo: true, updatedAt: true } }),
    p.find({ collection: 'robots', depth: 1, pagination: false, select: { slug: true, image: true, seo: true, updatedAt: true } }),
    p.find({ collection: 'posts', where: { _status: { equals: 'published' } }, depth: 1, pagination: false, select: { slug: true, cover: true, seo: true, updatedAt: true } }),
    closedPaths(),
  ])
  const hidden = new Set<string>(pages.docs.filter((d) => d.seo?.noIndex).map((d) => d.slug))
  closed.forEach((path) => hidden.add(path.slice(1))) // blog / shop stay closed until they have content
  const updated = new Map<string, string>(pages.docs.map((d) => [d.slug, d.updatedAt]))
  const entry = (path: (l: Locale) => string, lastModified?: string, image?: number | Media | null) => {
    const languages = { ...Object.fromEntries(locales.map((x) => [x, SITE_URL + path(x)])), 'x-default': SITE_URL + path('tr') }
    const url = abs(image)
    return locales.map((l) => ({ url: SITE_URL + path(l), lastModified, alternates: { languages }, images: url ? [url] : undefined }))
  }
  return [
    ...[...new Set<string>([...pageSlugs, ...pages.docs.map((d) => d.slug)])]
      .filter((s) => !hidden.has(s))
      .flatMap((s) => entry((l) => pathFor(l, s), updated.get(s))),
    ...robots.docs.filter((r) => !r.seo?.noIndex).flatMap((r) => entry((l) => `/${l}/robots/${r.slug}`, r.updatedAt, r.image)),
    ...posts.docs.filter((r) => !r.seo?.noIndex).flatMap((r) => entry((l) => `/${l}/blog/${r.slug}`, r.updatedAt, r.cover)),
  ]
}

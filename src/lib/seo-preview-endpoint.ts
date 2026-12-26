import type { Endpoint } from 'payload'

import { isLocale } from '@/i18n/config'
import type { Media, Page, Post, Robot } from '@/payload-types'

import { autoPageSeo, postSeo, robotSeo, sitePath, TITLE_SUFFIX } from './auto-seo'
import { SITE_URL } from './url'

/** GET /api/seo-preview?collection&id&locale -> the automatic SEO of a saved document, for the panel preview. */
export const seoPreviewEndpoint: Endpoint = {
  path: '/seo-preview',
  method: 'get',
  handler: async (req) => {
    if (!req.user) return Response.json({ error: 'Giriş yapmalısın.' }, { status: 401 })
    const q = new URL(req.url!).searchParams
    const collection = q.get('collection') ?? ''
    const locale = q.get('locale') ?? ''
    const id = q.get('id')
    if (!['pages', 'posts', 'robots'].includes(collection) || !isLocale(locale) || !id) {
      return Response.json({ error: 'Eksik ya da hatalı istek.' }, { status: 400 })
    }
    const { payload } = req
    const doc = (await payload.findByID({ collection: collection as 'pages', id, locale, depth: 1, draft: true })) as unknown
    const auto =
      collection === 'pages' ? await autoPageSeo(payload, locale, doc as Page) : collection === 'posts' ? postSeo(doc as Post) : robotSeo(doc as Robot, locale)
    const site = await payload.findGlobal({ slug: 'site-settings', locale, depth: 1 })
    const saved = (doc as { seo?: { image?: Media | number | null } }).seo?.image
    const image = [saved, auto.image, site.ogImage].find((m): m is Media => Boolean(m && typeof m === 'object' && m.url))
    const isHome = collection === 'pages' && (doc as Page).slug === 'home'
    return Response.json({
      title: auto.title,
      description: auto.description || site.description || '',
      suffix: isHome ? '' : TITLE_SUFFIX,
      url: SITE_URL + (sitePath(collection, doc as Record<string, unknown>, locale) ?? ''),
      image: image?.url ?? null,
    })
  },
}

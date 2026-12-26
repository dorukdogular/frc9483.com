import { locales, pageSlugs, type Locale } from '@/i18n/config'
import { autoPageSeo, pageHeading, postSeo, robotSeo } from '@/lib/auto-seo'
import { closedPaths, global, list, payload } from '@/lib/payload'
import { pathFor, SITE_URL } from '@/lib/seo'

// Static so crawlers (and Lighthouse) get an instant answer; refreshed on admin saves and hourly.
export const dynamic = 'force-static'
export const revalidate = 3600

const labels: Record<Locale, { pages: string; robots: string; posts: string }> = {
  tr: { pages: 'Sayfalar', robots: 'Robotlar', posts: 'Blog' },
  en: { pages: 'Pages', robots: 'Robots', posts: 'Blog' },
}

const link = (title: string, path: string, note?: string | null) =>
  `- [${title}](${SITE_URL}${path})${note ? `: ${note.replace(/\s+/g, ' ').trim()}` : ''}`

async function section(locale: Locale) {
  const p = await payload()
  const [nav, site, pages, robots, posts, closed] = await Promise.all([
    global('navigation', locale),
    global('site-settings', locale),
    p.find({ collection: 'pages', locale, depth: 0, pagination: false }),
    list('robots', locale, { sort: '-season' }),
    list('posts', locale, { sort: '-date', limit: 100 }),
    closedPaths(),
  ])
  // menu order first, then the pages the menu does not list (join, custom pages)
  const menu = (nav.links ?? []).map((l) => l.href.slice(1))
  const slugs = [...new Set(['home', ...menu, ...pageSlugs, ...pages.docs.map((d) => d.slug)])]
  const pageLines = await Promise.all(
    slugs.map(async (slug) => {
      const doc = pages.docs.find((d) => d.slug === slug)
      // menu entries that are not pages (and closed or hidden pages) are left out
      if (closed.has(`/${slug}`) || doc?.seo?.noIndex || (!doc && !(pageSlugs as readonly string[]).includes(slug))) return null
      const auto = await autoPageSeo(p, locale, { ...doc, slug })
      return link(pageHeading(slug, locale, doc), pathFor(locale, slug), doc?.seo?.description || auto.description || site.description)
    }),
  )
  const t = labels[locale]
  const lines = [
    `## ${t.pages} (${locale})`,
    ...pageLines.filter(Boolean),
    `\n## ${t.robots} (${locale})`,
    ...robots.filter((r) => !r.seo?.noIndex).map((r) => link(`${r.name} (${r.season})`, `/${locale}/robots/${r.slug}`, r.seo?.description || robotSeo(r, locale).description)),
  ]
  const visible = posts.filter((x) => !x.seo?.noIndex)
  if (visible.length) {
    lines.push(`\n## ${t.posts} (${locale})`, ...visible.map((x) => link(x.title, `/${locale}/blog/${x.slug}`, x.seo?.description || postSeo(x).description)))
  }
  return lines.join('\n')
}

// Format: https://llmstxt.org — Markdown with an H1, a blockquote summary, then link sections.
export async function GET() {
  const [s, about] = await Promise.all([global('site-settings', 'en'), global('about', 'en')])
  const sections = await Promise.all(locales.map(section))
  const body = [
    `# ${s.siteName}`,
    `> ${s.description?.replace(/\s+/g, ' ').trim() || `${s.teamName}: FIRST Robotics Competition team 9483 from Istanbul.`}`,
    `${s.teamName} is a FIRST Robotics Competition team. The site is available in Turkish (/tr) and English (/en).`,
    ...(about.lead ? [about.lead.replace(/\s+/g, ' ').trim()] : []),
    ...(s.email ? [`Contact: ${s.email}`] : []),
    ...sections,
    `## Optional\n- [Sitemap](${SITE_URL}/sitemap.xml)`,
  ].join('\n\n')
  return new Response(body + '\n', { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } })
}

import Link from 'next/link'
import type { Payload } from 'payload'

import { pageSlugs, type PageSlug } from '@/i18n/config'
import { pageHeading } from '@/lib/auto-seo'
import { pageContent } from '@/lib/page-content'

const cell = { padding: '8px 12px 8px 0', borderTop: '1px solid var(--theme-elevation-100)', verticalAlign: 'top' as const }

const seoState = (seo?: { title?: string | null; description?: string | null; noIndex?: boolean | null }) =>
  seo?.noIndex ? 'Gizli' : seo?.title || seo?.description ? 'Elle yazıldı' : 'Otomatik'

/** Dashboard: every page of the site with where its heading/SEO and its content are edited. */
export async function SitePages({ payload }: { payload: Payload }) {
  const { docs } = await payload.find({ collection: 'pages', locale: 'tr', depth: 0, pagination: false })
  const slugs = [...new Set<string>([...pageSlugs, ...docs.map((d) => d.slug)])]
  return (
    <section style={{ marginBottom: 'calc(var(--base) * 1.5)' }}>
      <h3 style={{ marginTop: 0 }}>Site sayfaları</h3>
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead>
            <tr>{['Sayfa', 'Başlık ve SEO', 'İçerik', 'SEO'].map((h) => <th key={h} style={{ padding: '0 12px 6px 0' }}>{h}</th>)}</tr>
          </thead>
          <tbody>
            {slugs.map((slug) => {
              const doc = docs.find((d) => d.slug === slug)
              return (
                <tr key={slug}>
                  <td style={cell}>
                    <a href={`/tr${slug === 'home' ? '' : `/${slug}`}`} target="_blank" rel="noopener">{pageHeading(slug, 'tr', doc)}</a>
                  </td>
                  <td style={cell}>
                    <Link href={doc ? `/admin/collections/pages/${doc.id}` : '/admin/collections/pages/create'}>{doc ? 'Düzenle' : 'Oluştur'}</Link>
                  </td>
                  <td style={cell}>
                    <span style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                      {pageContent[slug as PageSlug]?.map((l) => <Link key={l.href + l.label} href={l.href}>{l.label}</Link>) ?? 'Sayfanın kendisinde'}
                    </span>
                  </td>
                  <td style={cell}>{seoState(doc?.seo)}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </section>
  )
}

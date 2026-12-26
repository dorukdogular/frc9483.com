'use client'

import { useFormFields } from '@payloadcms/ui'
import Link from 'next/link'

import type { PageSlug } from '@/i18n/config'
import { pageContent, sharedContent, type ContentLink } from '@/lib/page-content'

const Links = ({ title, links }: { title: string; links: ContentLink[] }) => (
  <p style={{ margin: '4px 0', display: 'flex', gap: 12, flexWrap: 'wrap' }}>
    <strong>{title}</strong>
    {links.map((l) => (
      <Link key={l.href + l.label} href={l.href}>{l.label}</Link>
    ))}
  </p>
)

/** Top of a page's edit screen: the other screens that fill this page. */
export function PageContentLinks() {
  const slug = useFormFields(([f]) => f.slug?.value as string | undefined)
  if (!slug) return null
  const own = pageContent[slug as PageSlug]
  return (
    <div style={{ border: '1px solid var(--theme-elevation-150)', borderRadius: 4, padding: '8px 12px', marginBottom: 'var(--base)' }}>
      {own ? <Links title="Bu sayfanın içeriği:" links={own} /> : <p style={{ margin: '4px 0' }}>Özel sayfa: içeriği aşağıdaki alanlardan yazılır.</p>}
      <Links title="Her sayfada ortak:" links={sharedContent} />
    </div>
  )
}

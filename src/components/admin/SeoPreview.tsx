'use client'

import { useDocumentInfo, useFormFields, useLocale } from '@payloadcms/ui'
import { useEffect, useState } from 'react'

type Auto = { title: string; description: string; suffix: string; url: string; image: string | null }

const muted = { color: 'var(--theme-elevation-500)' }

function Note({ typed, length, max }: { typed: boolean; length: number; max: number }) {
  return (
    <span style={{ ...muted, fontSize: 12 }}>
      {typed ? 'elle yazıldı' : 'otomatik'} · <span style={{ color: length > max ? 'var(--theme-error-500)' : undefined }}>{length}/{max}</span>
      {length > max ? ' (aramada kesilebilir)' : ''}
    </span>
  )
}

/** How the page looks in a search result and when shared, with automatic values filling the empty fields. */
export function SeoPreview() {
  const { id, collectionSlug, lastUpdateTime } = useDocumentInfo()
  const locale = useLocale()?.code ?? 'tr'
  const title = useFormFields(([f]) => f['seo.title']?.value as string | undefined)
  const description = useFormFields(([f]) => f['seo.description']?.value as string | undefined)
  const noIndex = useFormFields(([f]) => Boolean(f['seo.noIndex']?.value))
  const [auto, setAuto] = useState<Auto | null>(null)
  const [error, setError] = useState('')

  // automatic values come from the saved document, so they refresh after each save
  useEffect(() => {
    if (!id) return
    const stop = new AbortController()
    fetch(`/api/seo-preview?collection=${collectionSlug}&id=${id}&locale=${locale}`, { credentials: 'include', signal: stop.signal })
      .then(async (r) => {
        if (!r.ok) throw new Error(String(r.status))
        setAuto(await r.json())
        setError('')
      })
      .catch((e) => e.name !== 'AbortError' && setError('Önizleme yüklenemedi.'))
    return () => stop.abort()
  }, [id, collectionSlug, locale, lastUpdateTime])

  if (!id) return <p style={muted}>Arama önizlemesi ilk kayıttan sonra görünür.</p>
  if (error) return <p style={muted}>{error}</p>
  if (!auto) return <p style={muted}>Önizleme yükleniyor…</p>

  const shownTitle = (title || auto.title) + auto.suffix
  const shownDescription = description || auto.description
  return (
    <div style={{ marginBottom: 'var(--base)' }}>
      {noIndex && <p style={{ color: 'var(--theme-error-500)' }}>Bu sayfa arama motorlarından gizli.</p>}
      <div style={{ border: '1px solid var(--theme-elevation-150)', borderRadius: 8, padding: 16, maxWidth: 620, opacity: noIndex ? 0.5 : 1 }}>
        <div style={{ ...muted, fontSize: 13, overflowWrap: 'anywhere' }}>{auto.url}</div>
        <div style={{ color: 'var(--theme-success-600)', fontSize: 19, lineHeight: 1.3, margin: '4px 0' }}>{shownTitle}</div>
        <div style={{ fontSize: 14, lineHeight: 1.5 }}>{shownDescription}</div>
        {auto.image && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={auto.image} alt="" style={{ display: 'block', marginTop: 12, width: '100%', maxWidth: 360, aspectRatio: '1200 / 630', objectFit: 'cover', borderRadius: 6 }} />
        )}
      </div>
      <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', marginTop: 6 }}>
        <span style={{ fontSize: 12 }}>Başlık: <Note typed={Boolean(title)} length={shownTitle.length} max={60} /></span>
        <span style={{ fontSize: 12 }}>Açıklama: <Note typed={Boolean(description)} length={shownDescription.length} max={160} /></span>
      </div>
      <p style={{ ...muted, fontSize: 12, margin: '6px 0 0' }}>Otomatik metin ve görsel, kaydettikçe güncellenir.</p>
    </div>
  )
}

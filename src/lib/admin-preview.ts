import { sitePath } from './auto-seo'

/** "Sitede aç" button on a document: the same document on the public site, in the language being edited. */
export const previewOf = (collection: 'pages' | 'posts' | 'robots') => (doc: Record<string, unknown>, { locale }: { locale: string }) =>
  collection === 'posts' && doc._status !== 'published' ? null : sitePath(collection, doc, locale || 'tr')

export const previewPage = (path: string) => (_doc: Record<string, unknown>, { locale }: { locale: string }) => `/${locale || 'tr'}${path}`

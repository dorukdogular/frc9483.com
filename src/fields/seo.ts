import type { GroupField } from 'payload'

/**
 * The SEO block of pages, posts and robots. Every field is optional: what is left empty is generated
 * (lib/auto-seo.ts), and the preview on top shows the result. `preview` is a UI field, not stored.
 */
export const seoField = (auto: string): GroupField => ({
  name: 'seo',
  type: 'group',
  label: 'SEO (isteğe bağlı)',
  admin: { description: `Boş bırakılan alanlar otomatik doldurulur: ${auto}` },
  fields: [
    { name: 'preview', type: 'ui', admin: { components: { Field: '/components/admin/SeoPreview#SeoPreview' }, disableListColumn: true } },
    { name: 'title', type: 'text', localized: true, label: 'Arama başlığı', admin: { description: 'Google ve tarayıcı sekmesi başlığı (≈60 karakter).' } },
    { name: 'description', type: 'textarea', localized: true, maxLength: 200, label: 'Arama açıklaması', admin: { description: 'Arama sonucunun altındaki metin (≈155 karakter).' } },
    { name: 'image', type: 'upload', relationTo: 'media', label: 'Paylaşım görseli', admin: { description: 'WhatsApp, X, LinkedIn önizlemesi (1200×630).' } },
    { name: 'noIndex', type: 'checkbox', defaultValue: false, label: 'Arama motorlarından gizle' },
  ],
})

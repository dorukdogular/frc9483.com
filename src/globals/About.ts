import type { GlobalConfig } from 'payload'

import { previewPage } from '@/lib/admin-preview'

export const About: GlobalConfig = {
  slug: 'about',
  label: 'Hakkımızda içeriği',
  admin: { group: 'Sayfalar', preview: previewPage('/about'), description: 'Hakkımızda sayfasının içeriği. Başlık, bölüm anahtarları ve SEO için: Sayfalar → Hakkımızda.' },
  access: { read: () => true },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Biz kimiz',
          fields: [
            { name: 'heroImage', type: 'upload', relationTo: 'media', label: 'Üst görsel' },
            { name: 'lead', type: 'textarea', localized: true, label: 'Giriş cümlesi', admin: { description: 'SEO açıklaması boşsa arama sonucunda bu metin kullanılır.' } },
            { name: 'paragraphs', type: 'array', label: 'Paragraflar', labels: { singular: 'Paragraf', plural: 'Paragraflar' }, fields: [{ name: 'text', type: 'textarea', required: true, localized: true, label: 'Metin' }] },
            { name: 'tagline', type: 'text', localized: true, label: 'Slogan' },
            { name: 'whoImage', type: 'upload', relationTo: 'media', label: 'Yandaki görsel', admin: { description: '"Biz kimiz?" bölümünün yanındaki görsel.' } },
          ],
        },
        {
          label: 'Rakamlar ve sıralama',
          fields: [
            {
              name: 'stats',
              type: 'array',
              label: 'Rakamlar',
              labels: { singular: 'Rakam', plural: 'Rakamlar' },
              fields: [
                { name: 'value', type: 'text', required: true, label: 'Değer' },
                { name: 'label', type: 'text', required: true, localized: true, label: 'Etiket' },
              ],
            },
            {
              name: 'rankings',
              type: 'array',
              label: 'Sezona göre sıralama',
              labels: { singular: 'Sezon', plural: 'Sezonlar' },
              fields: [
                { name: 'year', type: 'text', required: true, label: 'Yıl' },
                { name: 'title', type: 'text', required: true, localized: true, label: 'Başlık' },
                { name: 'result', type: 'text', localized: true, label: 'Sonuç' },
              ],
            },
          ],
        },
        {
          label: 'Fotoğraflar ve ekipler',
          fields: [
            { name: 'pairImages', type: 'upload', relationTo: 'media', hasMany: true, maxRows: 2, label: 'İkili fotoğraf bandı' },
            { name: 'teams', type: 'array', label: 'Takımdaki ekipler', labels: { singular: 'Ekip', plural: 'Ekipler' }, fields: [{ name: 'name', type: 'text', required: true, localized: true, label: 'Ekip adı' }] },
          ],
        },
      ],
    },
  ],
}

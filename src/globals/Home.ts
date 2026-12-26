import type { GlobalConfig } from 'payload'

import { previewPage } from '@/lib/admin-preview'

export const Home: GlobalConfig = {
  slug: 'home',
  label: 'Ana sayfa içeriği',
  admin: { group: 'Sayfalar', preview: previewPage(''), description: 'Ana sayfanın görselleri ve metinleri. Bölümleri açıp kapatmak ve SEO için: Sayfalar → Ana sayfa.' },
  access: { read: () => true },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Kapak',
          fields: [
            { name: 'heroImage', type: 'upload', relationTo: 'media', label: 'Kapak görseli' },
            { name: 'heroTitle', type: 'text', required: true, defaultValue: 'Overcharge', label: 'Büyük başlık' },
            { name: 'heroTag', type: 'text', defaultValue: '#9483', label: 'Başlığın üstündeki etiket' },
            {
              name: 'heroOverlay',
              type: 'number',
              label: 'Kapak karartması (%)',
              min: 0,
              max: 100,
              defaultValue: 70,
              admin: { step: 5, description: 'Görselin başlığın arkasına gelen alt kısmının karartma oranı. Başlık okunmuyorsa artır, görsel çok koyuysa azalt.' },
            },
          ],
        },
        {
          label: 'Başarılar',
          fields: [
            { name: 'sideImage', type: 'upload', relationTo: 'media', label: 'Yandaki görsel' },
            {
              name: 'highlights',
              type: 'array',
              label: 'Başarı listesi',
              labels: { singular: 'Başarı', plural: 'Başarılar' },
              fields: [
                { name: 'year', type: 'text', required: true, label: 'Yıl' },
                { name: 'title', type: 'text', required: true, localized: true, label: 'Başarı' },
              ],
            },
          ],
        },
        {
          label: 'Fotoğraflar ve çağrı',
          fields: [
            { name: 'pairImages', type: 'upload', relationTo: 'media', hasMany: true, maxRows: 2, label: 'İkili fotoğraf bandı' },
            { name: 'ctaText', type: 'text', localized: true, defaultValue: 'Takımımıza katılmak ister misin?', label: 'Takıma katıl çağrısı' },
          ],
        },
      ],
    },
  ],
}

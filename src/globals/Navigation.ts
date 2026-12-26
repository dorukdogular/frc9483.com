import type { GlobalConfig } from 'payload'

import { previewPage } from '@/lib/admin-preview'

export const Navigation: GlobalConfig = {
  slug: 'navigation',
  label: 'Menü',
  admin: { group: 'Ayarlar', preview: previewPage(''), description: 'Üst menü ve alt bilgideki sayfa bağlantıları.' },
  access: { read: () => true },
  fields: [
    { name: 'logo', type: 'upload', relationTo: 'media', label: 'Logo' },
    {
      name: 'links',
      type: 'array',
      label: 'Menü bağlantıları',
      labels: { singular: 'Bağlantı', plural: 'Bağlantılar' },
      fields: [
        { name: 'label', type: 'text', required: true, localized: true, label: 'Yazı' },
        { name: 'href', type: 'text', required: true, label: 'Adres', admin: { description: 'Örn. /about (dil öneki otomatik eklenir)' } },
      ],
    },
  ],
}

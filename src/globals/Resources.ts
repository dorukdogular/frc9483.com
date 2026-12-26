import type { GlobalConfig } from 'payload'

import { previewPage } from '@/lib/admin-preview'

export const Resources: GlobalConfig = {
  slug: 'resources',
  label: 'Kaynaklar içeriği',
  admin: { group: 'Sayfalar', preview: previewPage('/resources'), description: 'Kaynaklar sayfasındaki bağlantılar. Başlık ve SEO için: Sayfalar → Kaynaklar.' },
  access: { read: () => true },
  fields: [
    {
      name: 'links',
      type: 'array',
      label: 'Bağlantılar',
      labels: { singular: 'Bağlantı', plural: 'Bağlantılar' },
      fields: [
        { name: 'label', type: 'text', required: true, localized: true, label: 'Ad' },
        { name: 'url', type: 'text', required: true, label: 'Web adresi' },
        { name: 'description', type: 'text', localized: true, label: 'Açıklama', admin: { description: 'Bağlantının ne işe yaradığı, tek satır.' } },
      ],
    },
  ],
}

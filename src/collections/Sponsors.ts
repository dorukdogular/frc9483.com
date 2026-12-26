import type { CollectionConfig } from 'payload'

export const Sponsors: CollectionConfig = {
  slug: 'sponsors',
  labels: { singular: 'Sponsor', plural: 'Sponsorlar' },
  admin: { group: 'İçerik', useAsTitle: 'name', defaultColumns: ['name', 'status', 'order'] },
  access: { read: () => true },
  defaultSort: 'order',
  fields: [
    { name: 'name', type: 'text', required: true, label: 'Sponsor adı', admin: { description: 'Marka adı (örn. AXA Sigorta).' } },
    { name: 'legalName', type: 'text', label: 'Şirket unvanı', admin: { description: 'Varsa tam şirket unvanı; markanın altında küçük yazılır.' } },
    { name: 'logo', type: 'upload', label: 'Logo', relationTo: 'media', admin: { description: 'Beyaz/şeffaf logo. Yoksa marka adı yazı olarak gösterilir.' } },
    { name: 'url', type: 'text', label: 'Web sitesi', admin: { description: 'Sponsorun sitesi (örn. https://axa.com.tr). Doluysa logo bu adrese bağlanır; boşsa logo bağlantısız görünür.' } },
    {
      name: 'status',
      label: 'Durum',
      type: 'select',
      required: true,
      defaultValue: 'active',
      options: [
        { label: 'Aktif (devam eden sponsorluk)', value: 'active' },
        { label: 'Geçmiş sponsor', value: 'past' },
      ],
    },
    { name: 'order', type: 'number', label: 'Sıra', defaultValue: 100 },
  ],
}

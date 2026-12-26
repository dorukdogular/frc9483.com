import type { CollectionConfig } from 'payload'

export const GalleryImages: CollectionConfig = {
  slug: 'gallery-images',
  labels: { singular: 'Galeri görseli', plural: 'Galeri' },
  admin: { group: 'İçerik', useAsTitle: 'caption', defaultColumns: ['caption', 'image', 'order'] },
  access: { read: () => true },
  defaultSort: 'order',
  fields: [
    { name: 'image', type: 'upload', label: 'Görsel', relationTo: 'media', required: true },
    { name: 'caption', type: 'text', label: 'Alt yazı', localized: true },
    { name: 'order', type: 'number', label: 'Sıra', defaultValue: 100 },
  ],
}

import type { CollectionConfig } from 'payload'

import { seoField } from '@/fields/seo'
import { previewOf } from '@/lib/admin-preview'
import { slugify } from '@/lib/text'

export const Posts: CollectionConfig = {
  slug: 'posts',
  labels: { singular: 'Blog yazısı', plural: 'Blog yazıları' },
  admin: { group: 'İçerik', useAsTitle: 'title', defaultColumns: ['title', 'date', '_status'], preview: previewOf('posts') },
  access: {
    read: ({ req }) => (req.user ? true : { _status: { equals: 'published' } }),
  },
  defaultSort: '-date',
  versions: { drafts: true },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Yazı',
          fields: [
            { name: 'title', type: 'text', required: true, localized: true, label: 'Başlık', admin: { description: 'Dil sekmesine göre ayrı yazılır: önce Türkçeyi, sonra sağ üstten English sekmesine geçip çeviriyi gir. English boş kalırsa sitenin İngilizce sayfasında Türkçe metin gösterilir.' } },
            { name: 'excerpt', type: 'textarea', localized: true, maxLength: 200, label: 'Özet', admin: { description: 'Kısa özet: blog listesinde ve paylaşım önizlemesinde (WhatsApp, X, LinkedIn…) görünür.' } },
            { name: 'cover', type: 'upload', relationTo: 'media', label: 'Kapak görseli', admin: { description: 'Paylaşım önizlemesinde görünen görsel de budur.' } },
            { name: 'content', type: 'richText', localized: true, label: 'Metin', admin: { description: 'Her dil ayrı yazılır (English sekmesi). Çeviri otomatik yapılmaz; boşsa Türkçe metin gösterilir.' } },
          ],
        },
        { label: 'SEO', fields: [seoField('yazı başlığı, özet (yoksa ilk cümleler), kapak görseli.')] },
      ],
    },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      label: 'Adres',
      admin: { position: 'sidebar', description: 'Boş bırakılırsa başlıktan otomatik üretilir (adres: /tr/blog/<adres>).' },
      hooks: {
        beforeValidate: [({ value, data }) => (value ? slugify(String(value)) : slugify(String(data?.title ?? '')))],
      },
    },
    { name: 'date', type: 'date', required: true, label: 'Yayın tarihi', defaultValue: () => new Date().toISOString(), admin: { position: 'sidebar' } },
  ],
}

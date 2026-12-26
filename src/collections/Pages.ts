import type { CollectionConfig } from 'payload'

import { seoField } from '@/fields/seo'
import { pageSlugs } from '@/i18n/config'
import { previewOf } from '@/lib/admin-preview'
import { sectionToggles } from '@/lib/sections'

type Data = Record<string, unknown>
/** Pages the team added themselves (and the blank form of a new one). */
const isCustom = (data: Data) => !data?.slug || !(pageSlugs as readonly string[]).includes(String(data.slug))

export const Pages: CollectionConfig = {
  slug: 'pages',
  labels: { singular: 'Sayfa', plural: 'Sayfalar (başlık ve SEO)' },
  admin: {
    group: 'Sayfalar',
    useAsTitle: 'title',
    defaultColumns: ['title', 'slug', 'updatedAt'],
    description: 'Sitedeki her sayfanın başlığı, giriş metni ve SEO bilgileri buradan yönetilir.',
    preview: previewOf('pages'),
  },
  access: { read: () => true },
  fields: [
    { name: 'contentLinks', type: 'ui', admin: { components: { Field: '/components/admin/PageContentLinks#PageContentLinks' }, disableListColumn: true } },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      label: 'Adres',
      validate: (v: unknown) =>
        typeof v === 'string' && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(v)
          ? true
          : 'Yalnızca küçük harf, rakam ve tire kullan (örn. kvkk-metni).',
      admin: {
        position: 'sidebar',
        description: `Sayfanın adresi (/tr/<adres>). Hazır sayfalar: ${pageSlugs.join(', ')}. Başka bir adres yeni bir sayfa oluşturur; menüye eklemek için Menü'ye /<adres> yaz.`,
      },
    },
    {
      type: 'tabs',
      tabs: [
        {
          label: 'İçerik',
          fields: [
            { name: 'title', type: 'text', required: true, localized: true, label: 'Paneldeki ad', admin: { description: 'Yönetim panelinde görünen ad.' } },
            { name: 'heading', type: 'text', localized: true, label: 'Sayfa başlığı', admin: { description: 'Sayfanın büyük başlığı. Boşsa varsayılan kullanılır.', condition: (data) => data?.slug !== 'home' } },
            {
              name: 'intro',
              type: 'textarea',
              localized: true,
              label: 'Giriş metni',
              // only join, contact and custom pages print it; a value already there stays editable
              admin: { condition: (data) => isCustom(data) || ['join', 'contact'].includes(String(data.slug)) || Boolean(data.intro) },
            },
            {
              name: 'body',
              type: 'richText',
              localized: true,
              label: 'Sayfa içeriği',
              admin: { condition: (data) => isCustom(data) || Boolean(data.body) },
            },
            {
              name: 'sections',
              type: 'group',
              label: 'Bölümler',
              admin: {
                description: 'Bu sayfadaki bölümleri göster / gizle. Kapalı bölüm sitede hiç görünmez; içeriği silinmez.',
                condition: (data) => sectionToggles.some((s) => s.page === data?.slug),
              },
              fields: sectionToggles.map((s) => ({
                name: s.key,
                type: 'checkbox' as const,
                label: s.label,
                defaultValue: true,
                admin: { condition: (data: Data) => data?.slug === s.page },
              })),
            },
            {
              name: 'seasonPhotos',
              type: 'array',
              label: 'Sezon fotoğrafları',
              labels: { singular: 'Sezon fotoğrafı', plural: 'Sezon fotoğrafları' },
              admin: {
                description: 'Ödüller sayfasında her sezonun solunda görünen fotoğraf. Yılı, Robotlar\'daki sezonla aynı yaz (örn. 2026). Kadrajı ayarlamak için görseli açıp odak noktasını taşı.',
                condition: (data) => data?.slug === 'awards',
              },
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'season', type: 'number', required: true, label: 'Sezon (yıl)', admin: { width: '30%' } },
                    { name: 'image', type: 'upload', relationTo: 'media', required: true, label: 'Fotoğraf', admin: { width: '70%' } },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: 'SEO',
          fields: [seoField('sayfa başlığı, giriş metni ya da sayfadaki içerikten açıklama, sayfanın ana görseli.')],
        },
      ],
    },
  ],
}

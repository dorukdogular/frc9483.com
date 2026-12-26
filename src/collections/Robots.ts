import type { CollectionConfig } from 'payload'

import { seoField } from '@/fields/seo'
import { previewOf } from '@/lib/admin-preview'
import { slugify } from '@/lib/text'

export const Robots: CollectionConfig = {
  slug: 'robots',
  labels: { singular: 'Robot', plural: 'Robotlar' },
  admin: { group: 'İçerik', useAsTitle: 'name', defaultColumns: ['name', 'season', 'offSeason'], preview: previewOf('robots') },
  access: { read: () => true },
  defaultSort: '-season',
  fields: [
    { name: 'name', type: 'text', required: true, label: 'Robot adı' },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      label: 'Adres',
      admin: { position: 'sidebar', description: 'Boş bırakılırsa addan otomatik üretilir (adres: /tr/robots/<adres>).' },
      hooks: { beforeValidate: [({ value, data }) => value || slugify(String(data?.name ?? ''))] },
    },
    { name: 'season', type: 'number', label: 'Sezon', required: true, admin: { description: 'Örn. 2026' } },
    { name: 'offSeason', type: 'checkbox', label: 'Sezon dışı', defaultValue: false, admin: { position: 'sidebar', description: 'Sezon dışı (off-season) robotlar ana robot listesinde değil, ayrı "Sezon dışı robotlar" bölümünde görünür ve ana sayfada gösterilmez.' } },
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Genel',
          fields: [
          { name: 'game', type: 'text', label: 'Sezon oyunu', admin: { description: 'Sezon oyunu, örn. Rebuilt' } },
          { name: 'image', type: 'upload', label: 'Robot fotoğrafı', relationTo: 'media', admin: { description: 'Robotun ürün fotoğrafı (ana sayfa, robot listesi ve robot sayfası).' } },
          { name: 'cadImage', type: 'upload', label: 'CAD görseli', relationTo: 'media', admin: { description: 'Robotun CAD görseli; robot sayfasında ayrı bir bölümde görünür. Boşsa bölüm hiç gösterilmez.' } },
          ],
        },
        {
          label: 'Sezon tablosu',
          fields: [
          {
            name: 'events',
            type: 'array',
            label: 'Sezon tablosu',
            labels: { singular: 'Etkinlik', plural: 'Etkinlikler' },
            admin: { description: 'Robot sayfasındaki sezon tablosu. FIRST Events sayfasındaki sıralama ve rekor değerleri.' },
            fields: [
              { name: 'event', type: 'text', label: 'Etkinlik', required: true, localized: true, admin: { description: 'Örn. İstanbul Regional' } },
              {
                type: 'row',
                fields: [
                  { name: 'rank', type: 'number', label: 'Sıralama', min: 1, admin: { description: 'Sıralama' } },
                  { name: 'teams', type: 'number', label: 'Takım sayısı', min: 1, admin: { description: 'Etkinlikteki takım sayısı' } },
                ],
              },
              {
                type: 'row',
                fields: [
                  { name: 'wins', type: 'number', label: 'Galibiyet', min: 0, defaultValue: 0 },
                  { name: 'losses', type: 'number', label: 'Mağlubiyet', min: 0, defaultValue: 0 },
                  { name: 'ties', type: 'number', label: 'Beraberlik', min: 0, defaultValue: 0 },
                ],
              },
              { name: 'result', type: 'text', label: 'Sonuç', localized: true, admin: { description: 'İsteğe bağlı sonuç, örn. Regional şampiyonu' } },
              {
                name: 'playoffs',
                type: 'array',
                label: 'Playoff maçları',
                labels: { singular: 'Playoff maçı', plural: 'Playoff maçları' },
                admin: { description: 'Etkinliğin altında, sezon tablosunda gösterilir. Kazanç/kayıp skordan otomatik hesaplanır.' },
                fields: [
                  { name: 'round', type: 'text', label: 'Tur', required: true, localized: true, admin: { description: 'Örn. Yarı final' } },
                  { name: 'opponents', type: 'text', label: 'Rakipler', required: true, admin: { description: 'Rakip ittifakın takımları, örn. 11000 · 11036 · 6064' } },
                  {
                    type: 'row',
                    fields: [
                      { name: 'scoreUs', type: 'number', required: true, min: 0, label: 'Bizim skor' },
                      { name: 'scoreThem', type: 'number', required: true, min: 0, label: 'Rakip skor' },
                    ],
                  },
                ],
              },
            ],
          },
          { name: 'epaRank', type: 'text', label: 'EPA sıralaması' },
          ],
        },
        {
          label: 'Ödüller',
          fields: [
          {
            name: 'awards',
            type: 'array',
            label: 'Ödüller',
            labels: { singular: 'Ödül', plural: 'Ödüller' },
            admin: { description: 'Bu robotun sezon ödülleri' },
            fields: [
              { name: 'event', type: 'text', required: true, localized: true, label: 'Etkinlik' },
              { name: 'title', type: 'text', required: true, localized: true, label: 'Ödül' },
              { name: 'banner', type: 'checkbox', label: 'Flama olarak göster', defaultValue: false, admin: { description: 'Sadece önemli ödüller için işaretle: robot sayfasında, ana sayfada ve ödüller sayfasında flama olarak görünür.' } },
              { name: 'image', type: 'upload', relationTo: 'media', label: 'Flama görseli (isteğe bağlı)', admin: { description: 'Doluysa otomatik mavi flama yerine bu görsel gösterilir (örn. kupa ya da ödül fotoğrafı). Yalnızca "Flama olarak göster" işaretliyse görünür.', condition: (_data, sibling) => Boolean(sibling?.banner) } },
            ],
          },
          ],
        },
        {
          label: 'Video ve bağlantılar',
          fields: [
          {
            name: 'videos',
            type: 'array',
            label: 'Öne çıkan videolar',
            labels: { singular: 'Video', plural: 'Videolar' },
            admin: { description: 'Robot sayfasında kaydırılabilir şeritte gösterilir. Sürükleyerek sıralayabilirsin.' },
            fields: [
              { name: 'url', type: 'text', label: 'YouTube adresi', required: true, admin: { description: 'YouTube adresi, örn. https://youtu.be/xxxxxxxxxxx' } },
              { name: 'title', type: 'text', localized: true, label: 'Video başlığı', admin: { description: 'İsteğe bağlı başlık (video altında görünür).' } },
            ],
          },
          {
            name: 'links',
            type: 'group',
            label: 'Bağlantılar',
            admin: { description: 'Sezon robotlarında The Blue Alliance, Statbotics ve FIRST Events adresleri boşsa sezon adresi otomatik kullanılır. Off-season robotlarda hepsi isteğe bağlıdır: yalnızca doldurduklarını gösterir.' },
            fields: [
              { name: 'tba', type: 'text', label: 'The Blue Alliance' },
              { name: 'youtube', type: 'text' },
              { name: 'statbotics', type: 'text', label: 'Statbotics' },
              { name: 'firstEvents', type: 'text', label: 'FIRST Events' },
              { name: 'chiefDelphi', type: 'text', label: 'Chief Delphi', admin: { description: "Robotun Chief Delphi tanıtım/build thread'i, örn. https://www.chiefdelphi.com/t/..." } },
              { name: 'chiefDelphiTitle', type: 'text', label: 'Chief Delphi başlığı', admin: { description: 'Örn. Team 9483 Presents: Enigma' } },
            ],
          },
          ],
        },
        {
          label: 'SEO',
          fields: [seoField('robot adı ve sezonu, sezon/ödül bilgisinden açıklama, robot fotoğrafı.')],
        },
      ],
    },
  ],
}

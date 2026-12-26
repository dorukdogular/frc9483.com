import type { GlobalConfig } from 'payload'

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  access: {
    read: () => true,
  },
  label: 'Site ayarları',
  admin: { group: 'Ayarlar' },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Genel',
          fields: [
            {
              name: 'siteName',
              type: 'text',
              required: true,
              defaultValue: 'Overcharge · FRC 9483',
              label: 'Site adı',
              admin: { description: 'Ana sayfanın sekme ve arama başlığı, paylaşımlarda site adı.' },
            },
            {
              name: 'teamName',
              type: 'text',
              required: true,
              defaultValue: 'FRC 9483 İstanbul Wildcats',
              label: 'Takım adı',
            },
            { name: 'email', type: 'email', label: 'E-posta' },
            {
              name: 'forms',
              type: 'group',
              label: 'Başvuru',
              admin: { description: 'Katıl butonunun gideceği Google Form bağlantısı. İletişim formu sitede yerleşiktir; mesajlar "Gelen mesajlar" altında toplanır.' },
              fields: [{ name: 'joinUrl', type: 'text', label: 'Başvuru formu (Google Form) adresi' }],
            },
          ],
        },
        {
          label: 'Alt bilgi ve bağlantılar',
          fields: [
            { name: 'footerTitle', type: 'text', defaultValue: 'OVERCHARGE', label: 'Büyük yazı', admin: { description: 'Alt bilgideki büyük yazı.' } },
            { name: 'footerSubtitle', type: 'text', defaultValue: '#9483 · İstanbul', label: 'Küçük yazı' },
            {
              name: 'socials',
              type: 'array',
              label: 'Sosyal medya ve dış bağlantılar',
              labels: { singular: 'Bağlantı', plural: 'Bağlantılar' },
              fields: [
                { name: 'label', type: 'text', required: true, label: 'Ad' },
                { name: 'url', type: 'text', required: true, label: 'Web adresi' },
                { name: 'showOnContact', type: 'checkbox', label: 'İletişim sayfasında göster', defaultValue: false },
              ],
            },
          ],
        },
        {
          label: 'SEO',
          fields: [
            {
              name: 'description',
              type: 'textarea',
              localized: true,
              label: 'Varsayılan site açıklaması',
              admin: { description: 'Kendi açıklaması üretilemeyen sayfalarda arama sonucunda bu görünür.' },
            },
            { name: 'ogImage', type: 'upload', relationTo: 'media', label: 'Varsayılan paylaşım görseli', admin: { description: '1200×630.' } },
            {
              name: 'verification',
              type: 'group',
              label: 'Arama motoru doğrulaması',
              admin: { description: 'Siteyi Google Search Console ve Bing Webmaster Tools\'a eklerken verilen "HTML etiketi" kodunu buraya yapıştır (etiketin tamamı da olur). Sonra oradan sitemap.xml adresini gönder.' },
              fields: [
                { name: 'google', type: 'text', label: 'Google doğrulama kodu' },
                { name: 'bing', type: 'text', label: 'Bing doğrulama kodu' },
              ],
            },
          ],
        },
      ],
    },
  ],
}

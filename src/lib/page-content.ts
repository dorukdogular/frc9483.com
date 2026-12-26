/** Where each page's content is edited in the panel. Used by the dashboard list and the page's edit screen. */
import type { PageSlug } from '@/i18n/config'

export type ContentLink = { label: string; href: string }

const to = (path: string, label: string): ContentLink => ({ label, href: `/admin/${path}` })
const robots = (label = 'Robotlar') => to('collections/robots', label)
const settings = (label: string) => to('globals/site-settings', label)

export const pageContent: Record<PageSlug, ContentLink[]> = {
  home: [to('globals/home', 'Kapak, başarılar, fotoğraflar'), robots(), to('collections/sponsors', 'Sponsorlar')],
  about: [to('globals/about', 'Metinler, rakamlar, ekipler')],
  robots: [robots()],
  awards: [robots('Ödüller (her robotun içinde)')],
  sponsors: [to('collections/sponsors', 'Sponsorlar')],
  join: [settings('Başvuru formu bağlantısı')],
  contact: [settings('E-posta ve sosyal medya'), to('collections/contact-messages', 'Gelen mesajlar')],
  blog: [to('collections/posts', 'Blog yazıları')],
  resources: [to('globals/resources', 'Bağlantılar'), robots('Videolar (her robotun içinde)')],
  gallery: [to('collections/gallery-images', 'Galeri görselleri')],
  shop: [to('collections/products', 'Ürünler')],
}

/** Shown on every page. */
export const sharedContent: ContentLink[] = [to('globals/navigation', 'Menü'), settings('Alt bilgi'), to('globals/ui-text', 'Buton ve etiket metinleri')]

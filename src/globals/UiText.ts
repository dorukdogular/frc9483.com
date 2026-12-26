import type { Field, GlobalConfig } from 'payload'

import { uiDefaults, uiKeys, type UiKey } from '@/i18n/config'

/** Grouped by where the text appears; a key missing here lands in "Diğer". */
const groups: [label: string, keys: UiKey[]][] = [
  ['Menü ve genel', ['join', 'joinTeam', 'apply', 'menu', 'closeMenu', 'skipToContent', 'newTab', 'team', 'contact', 'close', 'previous', 'next', 'viewLarge', 'notFoundTitle', 'notFoundBack']],
  ['Ana sayfa, robotlar, ödüller', ['robotsTitle', 'detail', 'achievements', 'allAwards', 'sponsors', 'allSponsors', 'offSeasonRobots', 'awardsNote', 'back', 'cadView', 'seasonSummary', 'seasonAwards', 'highlights', 'videosLabel', 'playVideo', 'sources', 'sourceNote', 'buildThread', 'tableEvent', 'tableRank', 'tableRecord', 'tableTotal', 'tableOf', 'playoffs', 'won', 'lost']],
  ['Hakkımızda, sponsorlar, mağaza', ['who', 'teams', 'rankings', 'activeSponsors', 'pastSponsors', 'sponsorStats', 'sponsorCta', 'writeUs', 'unitsSuffix', 'soldOut', 'noProducts', 'orderNote']],
  ['Katıl ve iletişim formu', ['joinIntro', 'joinClosed', 'openForm', 'formHint', 'contactIntro', 'formName', 'formEmail', 'formTopic', 'formMessage', 'formSend', 'formSending', 'formSuccessTitle', 'formSuccessText', 'topicSponsor', 'topicCollab', 'topicJoin', 'topicOther', 'errName', 'errEmail', 'errMessage', 'errGeneric']],
]
const rest = uiKeys.filter((k) => !groups.some(([, keys]) => keys.includes(k)))

const field = (key: UiKey): Field => ({
  name: key,
  type: 'text',
  localized: true,
  label: uiDefaults.tr[key],
  admin: { description: `Varsayılan: ${uiDefaults.tr[key]}` },
})

export const UiText: GlobalConfig = {
  slug: 'ui-text',
  label: 'Arayüz metinleri',
  access: { read: () => true },
  admin: { group: 'Ayarlar', description: 'Butonlar ve küçük etiketler. Boş bırakılan alan varsayılan metni kullanır.' },
  fields: [...groups, ['Diğer', rest] as const]
    .filter(([, keys]) => keys.length)
    .map(([label, keys]) => ({ type: 'collapsible' as const, label, admin: { initCollapsed: true }, fields: keys.map(field) })),
}

import { CONTENT_VERIFIED_AT } from '../types'
import type { Work } from '../types'

export default {
  id: 'vket-2026-summer',
  slug: 'vket-2026-summer',
  title: 'Virtual Market 2026 Summer 出展',
  summary: '短編インクリメンタルゲームの進行に合わせ、4つの作品を紹介したVket出展。',
  introduction: [
    '展示ワールド「VOLTAGER - EX-Volcano」に出展し、「TonboBattlefield」シリーズ、「いただき！お菓子パーティ」（いた菓子）、「がぶがぶスペクター」、「クソでっけぇプッシャーゲーム」を紹介した。',
    'Antimatter Dimensions風の短編インクリメンタルゲームを遊べる構成とし、進行に合わせて各作品を案内した。ブースの雰囲気も過去のVketから大きく変えている。',
  ],
  category: 'vket',
  status: 'confirmed-record',
  role: 'exhibitor',
  period: '2026',
  firstPublishedAt: '2026-07-11',
  vketExhibition: {
    world: {
      name: 'VOLTAGER - EX-Volcano',
      url: 'https://vrchat.com/home/world/wrld_a73461b0-e145-4d62-b7ec-23af56868af0/info',
    },
  },
  heroMedia: {
    kind: 'image',
    url: '/images/works/vket-2026-summer/hero.webp',
    alt: 'Virtual Market 2026 Summerに設置した短編インクリメンタルゲームで遊べるTonboWorkshopブース',
    credit: null,
  },
  media: [],
  featuredOrder: null,
  links: [
    {
      label: 'Vket出展者ページを見る',
      url: 'https://vket.com/2026Summer/exhibitor/1779',
      tags: ['primary'],
    },
  ],
  sources: [
    {
      label: 'Vket 2026 Summer 出展者ページ',
      url: 'https://vket.com/2026Summer/exhibitor/1779',
      kind: 'third-party-public',
      role: 'catalog',
      verifiedAt: '2026-12-27',
    },
    {
      label: 'VOLTAGER - EX-Volcano 出展一覧',
      url: 'https://vket.com/2026Summer/catalog/27?world_id=44',
      kind: 'third-party-public',
      verifiedAt: '2026-12-27',
    },
    {
      label: 'LefTonboによる出展告知',
      url: 'https://x.com/LefTonbo/status/2075816666462859538',
      kind: 'first-party-public',
      role: 'event-post',
      verifiedAt: CONTENT_VERIFIED_AT,
    },
  ],
  verifiedAt: '2026-12-27',
  factsPending: [
    {
      field: 'link-availability',
      note: '本人告知の公開状態をサイト公開前に再確認する。',
    },
  ],
} satisfies Work

import type { Work } from '../types'

const worldUrl = 'https://vrchat.com/home/launch?worldId=wrld_ac956402-b79c-497b-881a-2bea76be0020'

export default {
  id: 'obake-grabs-you',
  slug: 'obake-grabs-you',
  title: 'Obake Grabs You',
  summary: '2種類のおばけから逃げながら鍵を探し、地下からの脱出を目指すVRChatのゲームワールド。',
  introduction: [
    '「Ghost Licks You」と「Ghost Bites You」をもとに作り直した脱出ゲーム。ぺろぺろおばけとがぶがぶスペクターが、今度は同じマップで追いかけてくる。',
    '洞窟や墓地を抜けた先には、大広間や厨房、本棚が迷路になった図書館がある。探索が進むと、眠っていたおばけが次々と目を覚ます。',
  ],
  relatedSlugs: ['ghost-licks-you', 'ghost-bites-you'],
  category: 'vrchat-world',
  status: 'recent-public-record',
  role: 'self-produced',
  period: '2026',
  firstPublishedAt: null,
  heroMedia: {
    kind: 'image',
    url: '/images/works/obake-grabs-you/hero.webp',
    alt: '図書館で白い耳の長いアバターに手を伸ばす、黄色い目のおばけ',
    credit: null,
  },
  media: [],
  featuredOrder: null,
  links: [{ label: 'VRChatでワールドを開く', url: worldUrl, tags: ['primary'] }],
  sources: [
    { label: 'Obake Grabs You', url: worldUrl, kind: 'person-confirmed', verifiedAt: '2026-12-27' },
    {
      label: 'トンボワークショップの出品アイテムと作品画像',
      url: 'https://vket.com/2026Winter/exhibitor/2481',
      kind: 'third-party-public',
      verifiedAt: '2026-12-27',
    },
  ],
  verifiedAt: '2026-12-27',
  factsPending: [{ field: 'first-published-at', note: '初公開日は未確認。' }],
} satisfies Work

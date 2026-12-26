import type { Work } from '../types'

const catalogUrl = 'https://vket.com/2026Winter/exhibitor/2481'

export default {
  id: 'vket-2026-winter',
  slug: 'vket-2026-winter',
  title: 'Virtual Market 2026 Winter 出展',
  summary: 'いじげん動物園ズーカディアの「くらい広場」に、トンボワークショップとして出展。',
  introduction: [
    '2026年12月5日から20日まで、VRChatの「ぽかぽか草原」06番にブースを出した。',
    '出展カタログには「がぶがぶスペクター」のほか、「トンボバトルフィールド」「いただき！お菓子パーティ！！」「クソでっけぇプッシャーゲーム」などのワールドを掲載した。',
  ],
  category: 'vket',
  status: 'confirmed-record',
  role: 'exhibitor',
  period: '2026',
  firstPublishedAt: '2026-12-05',
  vketExhibition: {
    world: { name: 'いじげん動物園ズーカディア - くらい広場', url: null },
  },
  heroMedia: null,
  media: [],
  featuredOrder: null,
  links: [{ label: 'Vket出展者ページを見る', url: catalogUrl, tags: ['primary'] }],
  sources: [
    {
      label: 'Vket 2026 Winter 出展者ページ',
      url: catalogUrl,
      kind: 'third-party-public',
      role: 'catalog',
      verifiedAt: '2026-12-27',
    },
    {
      label: 'いじげん動物園ズーカディア - くらい広場 出展一覧',
      url: 'https://vket.com/2026Winter/catalog/39?world_id=71',
      kind: 'third-party-public',
      verifiedAt: '2026-12-27',
    },
  ],
  verifiedAt: '2026-12-27',
  factsPending: [
    { field: 'link-availability', note: '展示ワールドのPublic Linkは公開後に追記する。' },
    { field: 'media', note: 'ブース写真を確認後に掲載する。' },
  ],
} satisfies Work

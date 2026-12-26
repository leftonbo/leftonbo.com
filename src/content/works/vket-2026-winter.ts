import type { Work } from '../types'

const catalogUrl = 'https://vket.com/2026Winter/exhibitor/2481'

export default {
  id: 'vket-2026-winter',
  slug: 'vket-2026-winter',
  title: 'Virtual Market 2026 Winter 出展',
  summary:
    '「くらい広場」にブースを出展。新宿のGameVketでは「クソでっけぇプッシャーゲーム」の展示版づくりにも参加した。',
  introduction: [
    'VRChatでは、いじげん動物園ズーカディアの「くらい広場」にトンボワークショップとして出展した。場所はぽかぽか草原の06番。赤い看板の下で、がぶがぶスペクターが来場者を出迎えた。',
    '新宿で開催されたVketReal 2026 Winterでは、GameVketブースに「クソでっけぇプッシャーゲーム」が登場。LefTonboは展示版のワールド制作とUdonのプログラミングを手伝った。',
  ],
  category: 'vket',
  status: 'confirmed-record',
  role: 'exhibitor',
  period: '2026',
  firstPublishedAt: '2026-12-05',
  vketExhibition: {
    world: { name: 'いじげん動物園ズーカディア - くらい広場', url: null },
  },
  heroMedia: {
    kind: 'image',
    url: '/images/works/vket-2026-winter/hero.webp',
    alt: 'トレホットが赤い看板のトンボワークショップを案内する様子',
    credit: null,
  },
  media: [
    {
      kind: 'image',
      url: '/images/works/vket-2026-winter/visitors.webp',
      alt: 'ブースの操作パネルを囲む来場者と、向かいに浮かぶがぶがぶスペクター',
      credit: null,
    },
  ],
  featuredOrder: null,
  links: [
    { label: 'Vket出展者ページを見る', url: catalogUrl, tags: ['primary'] },
    {
      label: 'GameVketの展示告知（X）',
      url: 'https://x.com/pika1102_/status/2133895028728816119',
      tags: ['related'],
    },
    {
      label: '展示版のプッシャーゲームの様子（X）',
      url: 'https://x.com/LefTonbo/status/2134169321018700051',
      tags: ['related'],
    },
  ],
  sources: [
    {
      label: 'LefTonboによるブースの出展告知',
      url: 'https://x.com/LefTonbo/status/2129079529910218995',
      kind: 'person-confirmed',
      role: 'event-post',
      verifiedAt: '2026-12-27',
    },
    {
      label: 'VketReal 2026 Winter GameVket',
      url: 'https://vket.com/lp/2026Winter_real/experiences/games',
      kind: 'third-party-public',
      verifiedAt: '2026-12-27',
    },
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
  ],
} satisfies Work

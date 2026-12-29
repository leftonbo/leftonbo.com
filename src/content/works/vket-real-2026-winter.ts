import type { Work } from '../types'

const gameVket = 'https://vket.com/lp/2026Winter_real/experiences/games'

export default {
  id: 'vket-real-2026-winter',
  slug: 'vket-real-2026-winter',
  title: 'VketReal 2026 Winter 「でかプ」展示版',
  summary:
    'GameVketブースで遊べた「クソでっけぇプッシャーゲーム」の展示版。ワールド制作とUdonの実装に協力した。',
  introduction: [
    '12月19日と20日、新宿住友ビルの三角広場に、りくちさんと制作チームが手がけた「でかプ」が登場。VRChatのアカウントを持っていない人も、会場のVRゴーグルをかぶって巨大なプッシャー台で遊べた。',
  ],
  category: 'vrchat-world',
  status: 'confirmed-record',
  role: 'production-support',
  period: '2026',
  firstPublishedAt: '2026-12-19',
  relatedEdition: { slug: 'massive-medal-pusher', label: 'VRChatで遊べる通常版を見る' },
  heroMedia: {
    kind: 'image',
    url: '/images/works/vket-real-2026-winter/hero.webp',
    alt: '「クソでっけぇプッシャーゲーム」のポスターとプレイ画面を並べたGameVketの展示台',
    credit: null,
  },
  media: [
    {
      kind: 'image',
      url: '/images/works/vket-real-2026-winter/setup.webp',
      alt: 'GameVketのテーブルにVRゴーグル、モニター、メダル型のカードを並べたところ',
      caption: '設営時の様子',
      credit: null,
    },
  ],
  video: {
    url: '/videos/vket-real-2026-winter/star-fever.mp4',
    poster: '/images/works/vket-real-2026-winter/poster.webp',
    captions: '/videos/vket-real-2026-winter/star-fever.ja.vtt',
    description:
      'トリガーを長押ししてメダルを連射。すごろくやビンゴでジャックポットを当てると、巨大なメダルが降り注ぎます。',
  },
  featuredOrder: null,
  links: [
    { label: 'GameVketの展示作品を見る', url: gameVket, tags: ['primary'] },
    {
      label: 'GameVketの展示告知（X）',
      url: 'https://x.com/pika1102_/status/2133895028728816119',
      tags: ['related'],
    },
  ],
  sources: [
    {
      label: '展示版のプッシャーゲームの様子',
      url: 'https://x.com/LefTonbo/status/2134169321018700051',
      kind: 'person-confirmed',
      role: 'event-post',
      verifiedAt: '2026-12-27',
    },
    {
      label: 'VketReal 2026 Winter GameVket',
      url: gameVket,
      kind: 'third-party-public',
      verifiedAt: '2026-12-27',
    },
  ],
  verifiedAt: '2026-12-27',
  factsPending: [],
} satisfies Work

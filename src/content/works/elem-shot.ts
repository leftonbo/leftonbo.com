import type { Work } from '../types'

export default {
  id: 'elem-shot',
  slug: 'elem-shot',
  title: 'ElemShot',
  summary: '3種類のショットを使い分けて進むシューティングゲーム。',
  introduction: ['3種類のショットを使い分けて進むシューティングゲーム。'],
  category: 'game',
  status: 'archived',
  role: 'self-produced',
  period: '2013',
  firstPublishedAt: '2013-09-30',
  gameDetails: {
    genre: 'シューティング',
    developmentTool: 'DXライブラリ',
  },
  heroMedia: {
    kind: 'image',
    url: '/images/works/elem-shot/hero.webp',
    alt: 'ElemShotのゲーム画面',
    credit: null,
  },
  media: [
    {
      kind: 'image',
      url: '/images/works/elem-shot/gallery-02.webp',
      alt: '赤い弾が飛び交う中、自機が画面を横切る太いビームを放つ',
      credit: null,
    },
    {
      kind: 'image',
      url: '/images/works/elem-shot/gallery-03.webp',
      alt: '自機から扇状に広がるオレンジ色の弾が赤い敵に当たる場面',
      credit: null,
    },
  ],
  featuredOrder: null,
  links: [
    {
      label: '作品をダウンロード',
      url: 'https://drive.google.com/file/d/15Weks96HSMpK13ic01lo1OfrFfGD7I8X/view?usp=drive_link',
      note: 'Windows版のみ',
      tags: ['primary'],
    },
  ],
  sources: [
    {
      label: 'TonboNotion01: ElemShot',
      url: 'https://tonbonotion01.notion.site/1848538c8ca08080a8e8ec3a4ea3d487',
      kind: 'first-party-public',
      verifiedAt: '2026-07-26',
    },
    {
      label: 'カクレ家ホウモツコ: ElemShot',
      url: 'https://www.houmotsuko.net/game/old/elemshot/index',
      kind: 'first-party-public',
      verifiedAt: '2026-07-26',
    },
  ],
  verifiedAt: '2026-08-07',
  factsPending: [],
} satisfies Work

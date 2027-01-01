import type { Work } from '../types'

const gameUrl = 'https://sheep.leftonbo.com/'

export default {
  id: 'sheep-scream',
  slug: 'sheep-scream',
  title: 'めぇざまし',
  summary: 'めぇ〜と叫んで、寝坊したお日さまを起こすインクリメンタルゲーム。',
  introduction: [
    '主人公は目覚まし羊のジリー。「めぇ〜」と叫んで起こした羊は群れに加わり、いっしょに叫んでくれる。',
    'ジリーは10秒ほどで眠ってしまう。集めた羊毛で「ひつじ座」の星をつないで強くなり、また叫びに行く。はじめは数匹の群れも、やがて100匹を超える。',
    'まよなか牧場から夜明けのふちまで、場所は6つ。羊は16種類で、おばけやテレビのほか、羊ではなさそうなのもいる。お日さまを起こすまでは1時間半ほど。',
  ],
  category: 'game',
  status: 'published',
  role: 'self-produced',
  period: '2027',
  firstPublishedAt: '2027-01-01',
  gameDetails: {
    genre: 'インクリメンタル',
    developmentTool: 'TypeScript、Claude Code',
  },
  heroMedia: {
    kind: 'image',
    url: '/images/works/sheep-scream/hero.webp',
    alt: '夜の牧場で「めぇ〜」と叫ぶ目覚まし羊のジリーと、目を覚ました羊たち',
    credit: null,
  },
  media: [
    {
      kind: 'image',
      url: '/images/works/sheep-scream/gallery-02.webp',
      alt: '目を覚まして「おはよう！」と笑う大きな羊と、ジリーのうしろにずらりと並ぶ群れ',
      caption: '群れが大きくなれば、場所のぬしも起こせる',
      credit: null,
    },
    {
      kind: 'image',
      url: '/images/works/sheep-scream/gallery-03.webp',
      alt: '星座のようにつながった強化の一覧で、「とおぼえ」を選んでいる画面',
      caption: '羊毛で星をつなぐ「ひつじ座」',
      credit: null,
    },
    {
      kind: 'image',
      url: '/images/works/sheep-scream/gallery-04.webp',
      alt: '紫色の森で、くろひつじやおばけひつじの群れがほかの羊を起こしている場面',
      caption: 'おばけひつじは、近くまで行かないと見えない',
      credit: null,
    },
  ],
  featuredOrder: null,
  links: [
    {
      label: 'ブラウザで遊ぶ',
      url: gameUrl,
      note: 'PC・スマートフォン対応、日本語／英語',
      tags: ['primary'],
    },
  ],
  sources: [
    { label: 'めぇざまし', url: gameUrl, kind: 'first-party-public', verifiedAt: '2027-01-01' },
  ],
  verifiedAt: '2027-01-01',
  factsPending: [],
} satisfies Work

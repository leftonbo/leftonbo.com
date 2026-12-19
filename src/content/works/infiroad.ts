import type { Work } from '../types'

export default {
  id: 'infiroad',
  slug: 'infiroad',
  title: 'Infiroad',
  summary: '勇者と仲間を強化しながら無限回廊を進む、Unity製のクリッカーゲーム。',
  introduction: [
    '魔物に支配された世界を取り戻すため、勇者が分身を召喚する魔道書と一本の白剣を手に無限回廊を進む。',
    '勇者を召喚して戦い、最大20種類の仲間を雇って自動的に出現させられる。仲間ごとの能力に加え、レリックとミスリルによる強化要素を備える。',
  ],
  category: 'game',
  status: 'stopped-with-public-record',
  role: 'self-produced',
  period: '2015',
  firstPublishedAt: '2015-12-09',
  gameDetails: {
    genre: 'クリッカー',
    developmentTool: 'Unity 5.x',
  },
  heroMedia: {
    kind: 'image',
    url: '/images/works/infiroad/hero.webp',
    alt: 'Infiroadのゲーム画面',
    credit: null,
  },
  media: [
    {
      kind: 'image',
      url: '/images/works/infiroad/gallery-02.webp',
      alt: '草原での戦闘中に「盗賊のバンダナ」を見つけた場面',
      caption: '強力な効果をもつレリック、それを強化するミスリルを集めよう',
      credit: null,
    },
    {
      kind: 'image',
      url: '/images/works/infiroad/gallery-03.webp',
      alt: '夕焼けの中で大きな敵に斬りかかる勇者たち',
      credit: null,
    },
    {
      kind: 'image',
      url: '/images/works/infiroad/gallery-04.webp',
      alt: '画面上部にボスのHPが表示され、大勢の仲間が戦っている',
      caption: 'キミは無限に続く道をどこまで進むことができるかな？',
      credit: null,
    },
  ],
  featuredOrder: 4,
  links: [
    {
      label: '作品をダウンロード',
      url: 'https://drive.google.com/file/d/1PiEavuddwcomdSPQ8TrLLdRsPj60afHS/view?usp=drive_link',
      note: 'Windows版のみ',
      tags: ['primary'],
    },
    {
      label: 'ブラウザ版をプレイ',
      url: 'https://unityroom.com/games/infiroad',
      tags: ['action'],
    },
  ],
  sources: [
    {
      label: 'TonboNotion01: Infiroad',
      url: 'https://tonbonotion01.notion.site/game-infiroad',
      kind: 'first-party-public',
      verifiedAt: '2026-07-26',
    },
    {
      label: 'カクレ家ホウモツコ: Infiroad',
      url: 'https://www.houmotsuko.net/game/infiroad/index',
      kind: 'first-party-public',
      verifiedAt: '2026-07-26',
    },
  ],
  verifiedAt: '2026-08-07',
  factsPending: [],
} satisfies Work

import type { HomeContent } from './types'

export const homeContent = {
  introduction: ['2004年ごろからゲームをつくっています。', '最近はVRChatのワールドや3Dモデルも。'],
  highlights: [
    {
      slug: 'sheep-scream',
      label: 'めぇざまし',
      detail: '羊がめぇ〜っと叫ぶブラウザゲーム',
    },
    {
      slug: 'vket-2026-winter',
      label: 'Vket 2026 Winter',
      detail: 'くらい広場に自分のブースを出展',
    },
    {
      slug: 'vket-real-2026-winter',
      label: 'VketReal 2026 Winter',
      detail: '新宿で「でかプ」の展示をお手伝い',
    },
    {
      slug: 'obake-grabs-you',
      label: 'Obake Grabs You',
      detail: 'おばけが2種類、今度は同じマップに',
    },
    {
      slug: 'vket-2026-summer',
      label: 'Vket 2026 Summer',
      detail: 'ウィスプを温めて作品を発見',
    },
  ],
  activities: [
    {
      kind: 'works',
      areaId: 'vrchat-worlds',
      label: 'VRChatワールド',
      category: 'vrchat-world',
      workSlugs: ['kawauchi-board-game-world'],
    },
    {
      kind: 'works',
      areaId: 'games',
      label: 'ゲーム',
      category: 'game',
      workSlugs: ['light-trail'],
    },
    {
      kind: 'works',
      areaId: 'avatar-3d',
      label: '3Dモデル',
      category: 'avatar-3d',
      workSlugs: ['sajak-sahagin'],
    },
    {
      kind: 'external',
      areaId: 'web',
      label: 'Web',
      destinationLabel: 'GitHubへ',
      image: '/images/activity/web-github.webp',
    },
    {
      kind: 'external',
      areaId: 'original-characters',
      label: 'オリジナルキャラクター',
      destinationLabel: 'Notionへ',
      image: '/images/activity/original-characters-notion.webp',
    },
  ],
  primaryLinks: [
    { linkId: 'tonbo-notion', label: 'Notion' },
    { linkId: 'vrchat', label: 'VRChat' },
    { linkId: 'booth', label: 'BOOTH' },
    { linkId: 'github', label: 'GitHub' },
  ],
} satisfies HomeContent

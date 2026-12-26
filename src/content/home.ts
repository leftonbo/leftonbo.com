import type { HomeContent } from './types'

export const homeContent = {
  introduction: ['2004年ごろからゲームをつくっています。', '最近はVRChatのワールドや3Dモデルも。'],
  wispWorks: {
    coal: { slug: 'tonbo-battlefield-the-two-bases', hint: '両手に武器を持って対戦！' },
    candy: { slug: 'itagashi-board-game-world', hint: 'お題に合うお菓子はどれ？' },
    ghost: { slug: 'biter-spectre', hint: '好きな色に着替えられるおばけ。' },
    medal: { slug: 'massive-medal-pusher', hint: 'メダルの山を押し出そう！' },
  },
  activities: [
    {
      kind: 'works',
      areaId: 'vrchat-worlds',
      label: 'VRChatワールド',
      category: 'vrchat-world',
    },
    {
      kind: 'works',
      areaId: 'games',
      label: 'ゲーム',
      category: 'game',
    },
    {
      kind: 'works',
      areaId: 'avatar-3d',
      label: '3Dモデル',
      category: 'avatar-3d',
    },
    {
      kind: 'external',
      areaId: 'web',
      label: 'Web',
      destinationLabel: 'GitHubへ',
      image: '/icons/links/github.svg',
    },
    {
      kind: 'external',
      areaId: 'original-characters',
      label: 'オリジナルキャラクター',
      destinationLabel: 'Notionへ',
      image: '/icons/links/notion.svg',
    },
  ],
  primaryLinks: [
    { linkId: 'tonbo-notion', label: 'Notion' },
    { linkId: 'vrchat', label: 'VRChat' },
    { linkId: 'booth', label: 'BOOTH' },
    { linkId: 'github', label: 'GitHub' },
  ],
} satisfies HomeContent

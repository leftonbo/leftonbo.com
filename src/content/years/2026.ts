import type { YearPhoto, YearReview } from './types'

function photo(name: string, alt: string, caption: string, width = 1440, height = 810): YearPhoto {
  return {
    url: `/images/2026/${name}.webp`,
    smallUrl: `/images/2026/${name}-720.webp`,
    width,
    height,
    alt,
    caption,
  }
}

export const yearReview2026 = {
  year: 2026,
  title: '2026年のふりかえり',
  description: 'VRChatの写真と一緒に、2026年に遊んだこと、作ったものをふりかえります。',
  introduction: [
    '今年VRChatで撮った写真は、約2,600枚。そこから選んで、1月から順番にふりかえります。',
  ],
  publishedAt: '2026-12-31',
  socialImage: {
    url: '/images/og/2026.jpg',
    alt: '「2026年のふりかえり」の題と、年越しの花火、シャルベタワー、TDMアバター集会の写真',
  },
  coverEntryIds: ['new-year', 'tdm-final', 'sharube'],
  months: [
    {
      month: 1,
      entries: [
        {
          id: 'new-year',
          date: '1日',
          title: '年越し',
          paragraphs: ['フレンドさんといつもの祇園通りで年越し！'],
          photo: photo(
            'new-year',
            '夜の祇園通りで、打ち上がる花火を見上げるアバターたち',
            '2026/1/1　祇園通り',
          ),
        },
        {
          id: 'birthday',
          date: '21日',
          title: '誕生日',
          paragraphs: [
            '自分のホームワールドで、誕生日の集まり。今までと一緒だけど、みんな家にあるゲームで遊んでくれた。',
          ],
          photo: photo(
            'birthday',
            'HAPPYの文字の花火と、「みんな来てくれてありがとう」と映るトレホット',
            '2026/1/21　TonboHouse03',
          ),
          workSlugs: ['tonbo-house-03'],
        },
      ],
    },
    {
      month: 2,
      entries: [
        {
          id: 'sanrio-vfes',
          date: '12日',
          title: 'Sanrio Vfes',
          paragraphs: ['確か新作ショーだったかな。'],
          photo: photo(
            'sanrio-vfes',
            '暗い路地に並ぶ、白いフードのアバターと小さなアバター',
            '2026/2/12　Sanrio Vfes',
          ),
        },
        {
          id: 'dekapu-ver5',
          date: '23日',
          title: 'でかプ Ver.5',
          paragraphs: [
            '「クソでっけぇプッシャーゲーム」（でかプ）の大型アップデート。フェレッタチャンスのバランス調整は大変だったとおもう！',
          ],
          photo: photo(
            'dekapu-ver5',
            'あふれ出す巨大なメダルと、その前に並ぶアバターたち',
            '2026/2/16　でかプ',
          ),
          workSlugs: ['massive-medal-pusher'],
        },
      ],
    },
    {
      month: 3,
      entries: [
        {
          id: 'udon-light-dominant',
          date: '28日',
          title: 'UDON Light Dominant',
          paragraphs: [
            '今年、いちばん長くいたワールド。',
            '昔から遊んでるボドゲ！最近また新拡張が発表されたとか。',
          ],
          photo: photo(
            'udon-light-dominant',
            '99点で表彰台の1位に立つトレホットと、いっしょに遊んだアバターたち',
            '2026/3/29　99点で1位',
          ),
        },
      ],
    },
    {
      month: 4,
      entries: [
        {
          id: 'dekapu-anniversary',
          date: '13日',
          title: 'でかプ1周年',
          paragraphs: [
            'お祝いの絵を描いた。',
            '開発初期よりモチベーションは落ち着いたけど、それでもまだ新要素を作ってるよ。',
          ],
          photo: photo(
            'dekapu-anniversary',
            '「でかプ一周年！」と描いた絵の前に立つトレホット',
            '2026/4/13　でかプ',
          ),
          workSlugs: ['massive-medal-pusher'],
        },
      ],
    },
    {
      month: 5,
      entries: [
        {
          id: 'charaket',
          date: '5日〜8日',
          title: 'きゃらけっとと、いた菓子',
          paragraphs: [
            '5日は『いた菓子』のワールドで、きゃらけっととのコラボ。8日は、きゃらけっとの会場へ。',
          ],
          photo: photo(
            'charaket',
            'きゃらけっとの観覧車の前に集まった、たくさんのアバター',
            '2026/5/8　きゃらけっと 2026',
          ),
          workSlugs: ['itagashi-board-game-world'],
        },
        {
          id: 'kawauchi-tournament',
          date: '23日',
          title: '『かわうち』大会',
          paragraphs: ['大会用に観戦画面とか準備。想定以上に工数が多かった。'],
          photo: photo(
            'kawauchi-tournament',
            '芝生に集まって、大きな観戦画面を見るアバターたち',
            '2026/5/24　かわうち大会の会場',
          ),
          workSlugs: ['kawauchi-board-game-world'],
        },
      ],
    },
    {
      month: 6,
      entries: [
        {
          id: 'tdm-100th',
          date: '5日',
          title: 'TDMアバター集会の100回目',
          paragraphs: [
            '低頭身・デフォルメ・マスコットのアバターが集まる会。好きなのは、普段会わない人とも会えるところ。',
          ],
          photo: photo(
            'tdm-100th',
            '「TDMアバター集会」の看板を囲む、祝100回目の集合写真',
            '2026/6/5　TDMアバター集会',
          ),
        },
      ],
    },
    {
      month: 7,
      entries: [
        {
          id: 'vket-summer',
          date: '11日〜',
          title: 'Vket 2026 Summer',
          paragraphs: [
            'ウィスプを温めるブースを出展。ワールドの雰囲気にあわせつつ、ブース内のギミックでゲームが作れた。',
          ],
          photo: photo(
            'vket-summer',
            'TONBO WORKSHOPの看板の下で、青く燃えるウィスプ',
            '2026/6/17　下見のとき',
          ),
          workSlugs: ['vket-2026-summer'],
        },
      ],
    },
    {
      month: 8,
      entries: [
        {
          id: 'mogmog',
          date: '8日',
          title: 'MogMog集会',
          paragraphs: ['食べられ体験（思った以上にみんなアバターギミック作り込んでてすごい）。'],
          photo: photo(
            'mogmog',
            '山小屋を囲む大きなアバターたちと、屋根に乗った小さなアバターたち',
            '2026/8/8　MogMog集会',
          ),
        },
        {
          id: 'sun-feeders',
          date: '8月〜9月',
          title: 'Sun Feeders',
          paragraphs: [
            '太陽に燃料を運ぶ協力ゲーム。GodotでAIフルスクラッチで作ろうとしたけど、体験を担保できず制作断念。ゲーム制作の難易度を改めて感じた。',
          ],
          photo: photo(
            'sun-feeders',
            '布団などの燃料を、青い太陽へ運ぶゲーム画面',
            '試作の画面',
            1152,
            648,
          ),
        },
      ],
    },
    {
      month: 10,
      entries: [
        {
          id: 'itagashi-halloween',
          date: '23日',
          title: 'いた菓子ハロウィン',
          paragraphs: [
            'こだわったのは、ハロウィン専用の風景切り替えを作ったところ。内装はサークルの仲間にも手伝ってもらった。',
          ],
          photo: photo(
            'itagashi-halloween',
            'ハロウィンの飾りつけをした部屋に並ぶ、たくさんのアバター',
            '2026/10/23　いた菓子',
          ),
          workSlugs: ['itagashi-board-game-world'],
        },
        {
          id: 'sharube',
          date: '24日',
          title: 'シャルベ集会',
          paragraphs: [
            '「シャルベ」のアバターで集まって、積み上がるシャルベタワー。いつもどおり！（最近見ることがなかった）',
          ],
          photo: photo(
            'sharube',
            '雪の上で、時計の看板に山のように積み上がったシャルベたち',
            '2026/10/24　シャルベのふるさと',
          ),
        },
        {
          id: 'obake-grabs-you',
          date: '31日',
          title: 'Obake Grabs Youを公開',
          paragraphs: ['おばけから逃げる脱出ゲーム。復活して嬉しいという人が多かった！'],
          photo: {
            url: '/images/works/obake-grabs-you/hero.webp',
            width: 512,
            height: 512,
            alt: '白いおばけと、後ろで両手を上げる黒いおばけ',
            caption: 'Obake Grabs You',
          },
          workSlugs: ['obake-grabs-you'],
        },
      ],
    },
    {
      month: 11,
      entries: [
        {
          id: 'dekapu-meetup',
          date: '28日',
          title: 'でかプ交流会',
          paragraphs: ['でかプのワールドに集まって、みんなで集合写真。'],
          photo: photo(
            'dekapu-meetup',
            'でかプのワールドに段になって並ぶ、交流会の参加者たち',
            '2026/11/28　でかプ',
          ),
          workSlugs: ['massive-medal-pusher'],
        },
      ],
    },
    {
      month: 12,
      entries: [
        {
          id: 'vket-winter',
          date: '5日〜',
          title: 'Vket 2026 Winter',
          paragraphs: [
            'がぶがぶスペクターの「大食いブース」を出展。ギミック制限緩和と、AI環境の強化で、少しゲーム部分の作り込みが増えた。',
          ],
          photo: {
            url: '/images/works/vket-2026-winter/visitors.webp',
            width: 1920,
            height: 1080,
            alt: 'ブースのがぶがぶスペクターと、遊びに来たアバターたち',
            caption: 'いじげん動物園ズーカディア',
          },
          workSlugs: ['vket-2026-winter'],
        },
        {
          id: 'tdm-final',
          date: '18日',
          title: 'TDMアバター集会の最終回',
          paragraphs: ['何かといつも通り。'],
          photo: photo(
            'tdm-final',
            '「TDMアバター集会」の看板を囲む、最終回の集合写真',
            '2026/12/18　TDMアバター集会',
          ),
        },
        {
          id: 'vket-real',
          date: '19日〜20日',
          title: 'VketReal 2026 Winter',
          paragraphs: [
            '新宿の会場に、でかプの展示版が出た。みんな楽しんでくれてた。いつも遊んでくれてる人は、V6ティザー要素に驚いていた。',
          ],
          photo: {
            url: '/images/works/vket-real-2026-winter/setup.webp',
            width: 1440,
            height: 1080,
            alt: 'ポスターと画面、VRゴーグルが置かれた、でかプの展示ブース',
            caption: 'GameVketのブース',
          },
          workSlugs: ['vket-real-2026-winter'],
        },
        {
          id: 'hotplate-survival',
          date: '制作中',
          title: 'ホットプレートサバイバル',
          paragraphs: [
            'ホットプレートで料理して、ゾンビの襲撃をしのぐワールド。まだクオリティ担保ができておらず、リリースは2月になりそう。',
          ],
          photo: photo(
            'hotplate-survival',
            'ホットプレートを囲んで肉を焼く、トレホットと友だち',
            '2026/12/28　テストプレイ',
          ),
        },
      ],
    },
  ],
  madeWorkSlugs: [
    'obake-grabs-you',
    'vket-2026-summer',
    'vket-2026-winter',
    'vket-real-2026-winter',
    'massive-medal-pusher',
    'itagashi-board-game-world',
    'kawauchi-board-game-world',
  ],
  madeLinks: [
    { title: 'ElnalFTE', url: 'https://leftonbo.github.io/eel-rpg-game/' },
    {
      title: 'おばけの追いかけっこシミュレーター',
      url: 'https://leftonbo.github.io/ghost-hunt-sim/',
    },
  ],
} satisfies YearReview

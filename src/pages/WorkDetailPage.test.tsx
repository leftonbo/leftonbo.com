import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { works } from '../content/works'
import { WorkDetailPage } from './WorkDetailPage'

function getWork(id: string) {
  const work = works.find((item) => item.id === id)
  if (!work) throw new Error(`制作記事が見つかりません: ${id}`)
  return work
}

describe('WorkDetailPage', () => {
  it('リメイクの紹介から、もとになった二作品へ移動できる', () => {
    render(<WorkDetailPage work={getWork('obake-grabs-you')} works={works} />)
    const links = within(screen.getByRole('list', { name: '関連作品' }))
    for (const slug of ['ghost-licks-you', 'ghost-bites-you']) {
      expect(links.getByRole('link', { name: new RegExp(getWork(slug).title) })).toHaveAttribute(
        'href',
        '/works/' + slug + '/',
      )
    }
  })
  it('uses the dedicated hero image without repeating it in the gallery', () => {
    const work = getWork('light-trail')
    render(<WorkDetailPage work={work} works={works} />)

    const heroImage = document.querySelector('.work-detail__visual img')
    expect(heroImage).toHaveAttribute('src', work.heroMedia?.url)
    expect(
      document.querySelectorAll(`.work-gallery img[src="${work.heroMedia?.url}"]`),
    ).toHaveLength(0)
    const gallery = screen.getByRole('region', { name: '作品画像' })
    expect(gallery.querySelector('figcaption')).toBeNull()
    for (const media of work.media) {
      expect(within(gallery).getByRole('img', { name: media.alt })).toHaveAttribute(
        'src',
        media.url,
      )
      expect(within(gallery).queryByText(media.alt)).not.toBeInTheDocument()
    }
  })

  it('旧サイトで説明のある画像だけにキャプションを付け、連番は表示しない', () => {
    render(<WorkDetailPage work={getWork('infiroad')} works={works} />)

    const gallery = screen.getByRole('region', { name: '作品画像' })
    const figures = within(gallery).getAllByRole('figure')
    expect(figures).toHaveLength(3)
    expect(figures[0]).toHaveTextContent('強力な効果をもつレリック')
    expect(figures[1]).toHaveTextContent(/^$/)
    expect(figures[2]).toHaveTextContent('キミは無限に続く道をどこまで進むことができるかな？')
    expect(gallery).not.toHaveTextContent(/IMAGE \d+/)
  })

  it('キャプションがなくても画像のクレジットを残す', () => {
    const work = getWork('light-trail')
    const media = work.media.slice(0, 1).map((image) => ({ ...image, credit: '撮影者' }))
    render(<WorkDetailPage work={{ ...work, media }} works={works} />)

    expect(screen.getByRole('figure')).toHaveTextContent(/^撮影者$/)
  })

  it.each(['ghost-bites-you', 'ghost-licks-you', 'fluffy-wants-gem'])(
    '%s の公開先に無効な公開終了ボタンを表示する',
    (id) => {
      render(<WorkDetailPage work={getWork(id)} works={works} />)

      const button = screen.getByRole('button', { name: '公開終了' })
      expect(button).toBeDisabled()
      expect(button).not.toHaveAttribute('href')
      expect(button.closest('.work-detail__actions')).not.toBeNull()
      expect(screen.getByText(/現在は公開を終了している/)).toBeInTheDocument()
    },
  )

  it('アーカイブ済みでも配布先があればリンクを残す', () => {
    render(<WorkDetailPage work={getWork('ball-maze')} works={works} />)

    expect(screen.getByRole('link', { name: '作品をダウンロード' })).toBeInTheDocument()
    expect(screen.queryByText('公開終了')).not.toBeInTheDocument()
  })

  it('shows the default work mark when a work has no images', () => {
    render(<WorkDetailPage work={getWork('ball-maze')} works={works} />)

    expect(document.querySelector('.work-detail__visual--fallback .work-mark')).toBeInTheDocument()
    expect(document.querySelector('.work-detail__visual img')).not.toBeInTheDocument()
  })

  it('shows game-only facts and a common introduction for every work', () => {
    const { rerender } = render(<WorkDetailPage work={getWork('light-trail')} works={works} />)

    expect(screen.getByText('ジャンル')).toBeInTheDocument()
    expect(screen.getByText('RPG', { selector: 'dd' })).toBeInTheDocument()
    expect(screen.getByText('制作ツール')).toBeInTheDocument()
    expect(screen.getByText('RPGツクールMV')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: '作品紹介' })).toBeInTheDocument()
    expect(screen.getByText(/ゲームクリエイターズキャンプの企画制作作品/)).toBeInTheDocument()

    rerender(<WorkDetailPage work={getWork('tonbo-werewolf')} works={works} />)

    expect(screen.queryByText('ジャンル')).not.toBeInTheDocument()
    expect(screen.queryByText('制作ツール')).not.toBeInTheDocument()
    expect(screen.getByRole('heading', { name: '作品紹介' })).toBeInTheDocument()
    expect(screen.getByText(/「猫猫村」のような遊び/)).toBeInTheDocument()
  })

  it('labels the primary action for each destination instead of using a generic label', () => {
    const { rerender } = render(<WorkDetailPage work={getWork('tonbo-werewolf')} works={works} />)

    expect(screen.getByRole('link', { name: 'VRChatでワールドを開く' })).toHaveAttribute(
      'href',
      'https://vrchat.com/home/launch?worldId=wrld_07ee4e44-940f-4405-a398-e969114a0164',
    )

    rerender(<WorkDetailPage work={getWork('biter-spectre')} works={works} />)
    expect(screen.getByRole('link', { name: 'ショップで見る' })).toHaveAttribute(
      'href',
      'https://booth.pm/ja/items/5221596',
    )

    rerender(<WorkDetailPage work={getWork('infiroad')} works={works} />)
    expect(screen.getByRole('link', { name: '作品をダウンロード' })).toHaveAttribute(
      'href',
      'https://drive.google.com/file/d/1PiEavuddwcomdSPQ8TrLLdRsPj60afHS/view?usp=drive_link',
    )

    rerender(<WorkDetailPage work={getWork('vket-2025-summer')} works={works} />)
    expect(screen.getByRole('link', { name: 'Vket出展者ページを見る' })).toBeInTheDocument()
  })

  it('ゲームのWindows版注記と用途別の追加リンクを表示する', () => {
    const { rerender } = render(<WorkDetailPage work={getWork('infiroad')} works={works} />)

    expect(screen.getByText('Windows版のみ')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'ブラウザ版をプレイ' })).toHaveAttribute(
      'href',
      'https://unityroom.com/games/infiroad',
    )
    expect(screen.queryByText('関連リンク')).not.toBeInTheDocument()

    rerender(<WorkDetailPage work={getWork('heroad')} works={works} />)

    expect(screen.getByText('関連リンク')).toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: 'WOLF RPGエディターコンテスト 第8回 結果' }),
    ).toHaveAttribute('href', 'https://silversecond.com/WolfRPGEditor/Contest/result08.shtml')
    expect(screen.queryByRole('link', { name: 'ブラウザ版をプレイ' })).not.toBeInTheDocument()
  })

  it('公開終了したリンクをクリックできない状態で表示する', () => {
    const work = getWork('infiroad')
    const disabledWork = {
      ...work,
      links: work.links.map((link) =>
        link.tags.includes('primary') ? { ...link, disabled: true } : link,
      ),
    }

    render(<WorkDetailPage work={disabledWork} works={works} />)

    expect(screen.queryByRole('link', { name: '作品をダウンロード' })).not.toBeInTheDocument()
    expect(screen.getByText('作品をダウンロード')).toHaveAttribute('aria-disabled', 'true')
  })

  it('omits an unconfirmed development tool and operational history labels', () => {
    render(<WorkDetailPage work={getWork('pipe-4-run')} works={works} />)

    expect(screen.getByText('対戦パズル')).toBeInTheDocument()
    expect(screen.queryByText('制作ツール')).not.toBeInTheDocument()
    expect(document.body.textContent).not.toMatch(/最終更新|更新履歴/)
  })

  it('shows the Vket world, catalog, and event post from structured content', () => {
    render(<WorkDetailPage work={getWork('vket-2025-summer')} works={works} />)

    expect(screen.getByRole('link', { name: /森聖街 ヤポプエト - 中願の秋夜/ })).toHaveAttribute(
      'href',
      'https://vrchat.com/home/launch?worldId=wrld_63f5b036-89d5-4d47-bc31-a6761173e13e',
    )
    expect(screen.getByRole('link', { name: /Vket 2025 Summer 出展者ページ/ })).toHaveAttribute(
      'href',
      'https://vket.com/2025Summer/exhibitor/310',
    )
    expect(screen.getByRole('heading', { name: '開催時のX投稿' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /開催時の投稿をXで見る/ })).toHaveAttribute(
      'href',
      'https://x.com/LefTonbo/status/1943618961502789769',
    )
  })

  it('shows a linked introduction video when the work provides one', () => {
    render(<WorkDetailPage work={getWork('biter-spectre')} works={works} />)

    expect(screen.getByRole('heading', { name: '紹介動画' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'YouTubeで紹介動画を見る' })).toHaveAttribute(
      'href',
      'https://www.youtube.com/watch?v=L6p00Q4XVSM',
    )
    expect(screen.getByText('2023年12月2日')).toHaveAttribute('datetime', '2023-12-02')
  })

  it('夏の出展からEX-Volcanoの公開ワールドへ案内する', () => {
    render(<WorkDetailPage work={getWork('vket-2026-summer')} works={works} />)
    expect(screen.getByRole('link', { name: 'VRChatで展示ワールドを開く' })).toHaveAttribute(
      'href',
      getWork('vket-2026-summer').vketExhibition?.world.url,
    )
    expect(screen.getByRole('link', { name: /VOLTAGER - EX-Volcano/ })).toHaveAttribute(
      'href',
      'https://vrchat.com/home/world/wrld_a73461b0-e145-4d62-b7ec-23af56868af0/info',
    )
    expect(screen.queryByText('Public Link 未公開')).not.toBeInTheDocument()
  })

  it('Obake Grabs Youから本人確認済みのワールドを開ける', () => {
    render(<WorkDetailPage work={getWork('obake-grabs-you')} works={works} />)
    expect(screen.getByRole('link', { name: 'VRChatでワールドを開く' })).toHaveAttribute(
      'href',
      'https://vrchat.com/home/launch?worldId=wrld_ac956402-b79c-497b-881a-2bea76be0020',
    )
    expect(screen.getByText(/Ghost Licks You.*Ghost Bites You/)).toBeInTheDocument()
  })

  it('冬の個人出展とGameVketの展示を区別し、展示ワールドは未公開と示す', () => {
    render(<WorkDetailPage work={getWork('vket-2026-winter')} works={works} />)
    expect(screen.getByRole('link', { name: /開催時の投稿をXで見る/ })).toHaveAttribute(
      'href',
      'https://x.com/LefTonbo/status/2129079529910218995',
    )
    expect(screen.queryByText(/GameVket/)).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Vket出展者ページを見る/ })).toHaveAttribute(
      'href',
      'https://vket.com/2026Winter/exhibitor/2481',
    )

    const worldRow = screen.getByText('出展ワールド').closest('div')
    if (!worldRow) throw new Error('出展ワールド行がありません。')

    expect(within(worldRow).getByText('くらい広場', { exact: false })).toBeInTheDocument()
    expect(within(worldRow).getByText('Public Link 未公開')).toBeInTheDocument()
    expect(within(worldRow).queryByRole('link')).not.toBeInTheDocument()
  })

  it('でかプの通常版と展示版をそれぞれの記事から行き来できる', () => {
    const { rerender } = render(
      <WorkDetailPage work={getWork('massive-medal-pusher')} works={works} />,
    )
    expect(screen.getByRole('link', { name: 'VketRealでの展示版を見る' })).toHaveAttribute(
      'href',
      '/works/vket-real-2026-winter/',
    )
    rerender(<WorkDetailPage work={getWork('vket-real-2026-winter')} works={works} />)
    expect(screen.getByRole('link', { name: 'VRChatで遊べる通常版を見る' })).toHaveAttribute(
      'href',
      '/works/massive-medal-pusher/',
    )
  })

  it('VketRealの写真を区別し、紹介動画の読み込みは再生まで待つ', () => {
    const { container } = render(
      <WorkDetailPage work={getWork('vket-real-2026-winter')} works={works} />,
    )
    expect(screen.getByRole('img', { name: /ポスターとプレイ画面/ })).toBeInTheDocument()
    expect(screen.getByText('設営時の様子')).toBeInTheDocument()
    const video = container.querySelector('video')
    expect(video).toHaveAttribute('controls')
    expect(video).toHaveAttribute('preload', 'none')
    expect(video).not.toHaveAttribute('autoplay')
    expect(video?.querySelector('track[kind=captions]')).toHaveAttribute('srclang', 'ja')
  })

  it('VketRealの展示版はでかプチームへの制作協力として紹介する', () => {
    const work = { ...getWork('vket-real-2026-winter'), heroMedia: null }
    const { container } = render(<WorkDetailPage work={work} works={works} />)
    expect(container.querySelector('.work-detail__visual')).not.toBeInTheDocument()
    expect(screen.getByText('制作協力')).toBeInTheDocument()
    expect(screen.queryByText('出展ワールド')).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: /GameVketの展示告知/ })).toHaveAttribute(
      'href',
      'https://x.com/pika1102_/status/2133895028728816119',
    )
    expect(screen.getByRole('link', { name: /開催時の投稿をXで見る/ })).toHaveAttribute(
      'href',
      'https://x.com/LefTonbo/status/2134169321018700051',
    )
  })

  it('shows only the world for Vket 2022 Summer', () => {
    render(<WorkDetailPage work={getWork('vket-2022-summer')} works={works} />)

    expect(screen.getByRole('link', { name: /Poppin' Jump - Lemon Squash/ })).toBeInTheDocument()
    expect(screen.queryByText('カタログ')).not.toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: '開催時のX投稿' })).not.toBeInTheDocument()
  })
})

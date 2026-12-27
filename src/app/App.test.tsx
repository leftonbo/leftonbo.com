import axe from 'axe-core'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { App } from './App'

describe('App routes', () => {
  it('renders the top page with the primary journey', () => {
    const { container } = render(<App pathname="/" />)
    expect(screen.getByRole('heading', { level: 1, name: /LefTonbo/ })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'トレホットにタッチ' })).toBeInTheDocument()
    expect(screen.getAllByRole('link', { name: '制作を見る' })[0]).toHaveAttribute(
      'href',
      '/works/',
    )
    expect(screen.getByText('放浪するゲームクリエイター')).toBeInTheDocument()
    expect(screen.getByText('2004年ごろからゲームをつくっています。')).toBeInTheDocument()
    expect(screen.getByText('最近はVRChatのワールドや3Dモデルも。')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: '代表作' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: '作品をすべて見る' })).toHaveClass(
      'section-heading-row__action',
    )
    expect(screen.getByRole('heading', { name: 'つくっているもの' })).toBeInTheDocument()
    expect(screen.queryByText('Official portal & portfolio')).not.toBeInTheDocument()
    expect(
      screen.queryByText('公開できる制作と活動を、一か所からたどれるポータルです。'),
    ).not.toBeInTheDocument()
    expect(screen.queryByText(/LefTonboを知るための4作品/)).not.toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: '出展の記録' })).not.toBeInTheDocument()

    for (const card of container.querySelectorAll('.work-card')) {
      expect(within(card as HTMLElement).getAllByRole('link')).toHaveLength(1)
    }
  })

  it.each([
    ['/', /^(MAIN WORKS|WHAT I MAKE|OFFICIAL LINKS)$/],
    ['/works/', /^(Works|Index)$/],
    ['/profile/', /^(Profile|About|History|Practice|Activity areas|Official destinations)$/],
    ['/works/light-trail/', /^(Details|Introduction|Visual archive)$/],
    ['/works/biter-spectre/', /^Video$/],
    ['/works/vket-2025-summer/', /^Event post$/],
  ] as const)('%s で見出しに英語の装飾文を添えない', (pathname, label) => {
    render(<App pathname={pathname} />)
    expect(screen.queryAllByText(label)).toHaveLength(0)
  })

  it('トレホットに触れたときだけゲームを開き、次の仲間までを表示する', async () => {
    const user = userEvent.setup()
    render(<App pathname="/" />)
    const trehot = screen.getByRole('button', { name: 'トレホットにタッチ' })
    expect(screen.queryByText('妖精')).not.toBeInTheDocument()
    await user.click(trehot)
    expect(screen.getByLabelText('マナ 1')).toBeVisible()
    expect(screen.queryByText('クリスタル魚')).not.toBeInTheDocument()
    const fairy = screen.getByRole('button', { name: /妖精を購入/ })
    expect(fairy).toBeEnabled()
    expect(fairy).toHaveAccessibleName(/貯まり次第購入/)
    await user.keyboard('{Enter} ')
    expect(screen.getByLabelText('マナ 3')).toBeVisible()
    for (let i = 3; i < 10; i++) await user.click(trehot)
    await user.click(fairy)
    const game = within(screen.getByRole('group', { name: 'トレホットのマナ集め' }))
    expect(game.getByRole('link', { name: /Infiroad/ })).toHaveAttribute('href', '/works/infiroad/')
    expect(screen.getByText('クリスタル魚')).toBeVisible()
    expect(screen.queryByText('黒おばけ')).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /自己紹介に戻る/ }))
    expect(screen.queryByText('妖精')).not.toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /LefTonbo/ })).toBeVisible()
    await user.click(trehot)
    expect(screen.getByText('クリスタル魚')).toBeVisible()
  })

  it('renders the profile without an activity policy section', () => {
    render(<App pathname="/profile/" />)

    expect(screen.getByRole('heading', { name: 'つくっている人' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: '活動の歩み' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Unityで「Infiroad」/ })).toHaveAttribute(
      'href',
      '/works/infiroad/',
    )
    expect(screen.getByRole('link', { name: /「でかプ」が新宿へ/ })).toHaveAttribute(
      'href',
      '/works/vket-real-2026-winter/',
    )
    expect(screen.getByRole('heading', { name: '制作環境' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: '活動について' })).not.toBeInTheDocument()
    expect(screen.getByRole('heading', { name: '制作しているもの' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'リンクと連絡先' })).toBeInTheDocument()
  })

  it('renders a detail page with an official destination and concise details', () => {
    render(<App pathname="/works/light-trail/" />)
    expect(screen.getByRole('heading', { level: 1, name: 'Light Trail' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: '作品をダウンロード' })).toHaveAttribute(
      'href',
      'https://drive.google.com/file/d/1HMw8Zo1vm36MpH8ocF6sZPFk4g7fcdkk/view?usp=drive_link',
    )
    expect(screen.getByText('Windows版のみ')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: '作品情報' })).toBeInTheDocument()
    expect(screen.getByText('2018年4月29日')).toHaveAttribute('datetime', '2018-04-29')
    expect(screen.getByRole('heading', { level: 2, name: '作品紹介' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: '作品画像' })).toBeInTheDocument()
    expect(screen.getAllByRole('img')).toHaveLength(5)
    expect(screen.getAllByRole('img')[0]).toHaveAttribute(
      'src',
      '/images/works/light-trail/hero.webp',
    )
    expect(screen.queryByText('出典と公式導線')).not.toBeInTheDocument()
  })

  it('renders a useful recovery page for invalid routes', () => {
    render(<App pathname="/works/not-real/" />)
    expect(screen.getByRole('main')).toContainElement(screen.getByRole('heading', { level: 1 }))
  })

  it('has no automated axe violations on the top page', async () => {
    const { container } = render(<App pathname="/" />)
    const result = await axe.run(container, {
      rules: {
        'color-contrast': { enabled: false },
      },
    })
    expect(result.violations).toEqual([])
  })

  it('has no automated axe violations on a work detail page', async () => {
    const { container } = render(<App pathname="/works/kawauchi-board-game-world/" />)
    const result = await axe.run(container, {
      rules: {
        'color-contrast': { enabled: false },
      },
    })
    expect(result.violations).toEqual([])
  })
})

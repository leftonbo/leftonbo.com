import { act, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { homeContent } from '../content/home'
import { works } from '../content/works'
import { WispGame } from './WispGame'
import { cost, initialGame, loadGame, maxLevel, play, production, saveGame } from './wisp-game'

const game = <WispGame introductions={homeContent.wispWorks} works={works} />

afterEach(() => {
  vi.useRealTimers()
  saveGame(initialGame)
})

describe('ウィスプの作品紹介', () => {
  it('長押しで炎が増え、フォーカスを失うと止まる', () => {
    vi.useFakeTimers()
    render(game)
    const heater = screen.getByRole('button', { name: /ウィスプを温める/ })
    const coal = screen.getByRole('button', { name: /石炭を強化/ })
    fireEvent.keyDown(heater, { key: ' ' })
    act(() => {
      vi.advanceTimersByTime(1200)
    })
    expect(coal).toBeEnabled()
    fireEvent.blur(heater)
    fireEvent(window, new Event('pagehide'))
    const before = loadGame()
    act(() => {
      vi.advanceTimersByTime(3000)
    })
    fireEvent(window, new Event('pagehide'))
    expect(loadGame()?.fire).toBe(before?.fire)
  })

  it('炎が足りると強化でき、同じアイテムを繰り返し強化しても作品は重複しない', async () => {
    const user = userEvent.setup()
    render(game)
    const heater = screen.getByRole('button', { name: /ウィスプを温める/ })
    const coal = screen.getByRole('button', { name: /石炭を強化/ })
    expect(coal).toBeDisabled()
    expect(screen.queryAllByRole('link')).toHaveLength(0)
    await user.click(heater)
    for (let i = 1; i < cost('coal', 0); i++) await user.keyboard('{Enter}')
    await user.click(coal)
    expect(screen.getByRole('link', { name: /TonboBattlefield/ })).toHaveAttribute(
      'href',
      `/works/${homeContent.wispWorks.coal.slug}/`,
    )
    expect(coal).toBeDisabled()
    for (let i = 0; i < cost('coal', 1); i++) fireEvent.click(heater)
    await user.click(coal)
    expect(screen.getAllByRole('link')).toHaveLength(1)
    expect(screen.getByText('Lv.2')).toBeInTheDocument()
  })

  it('ゲームを進めずに4作品を開ける', async () => {
    const user = userEvent.setup()
    render(game)
    await user.click(screen.getByRole('button', { name: /遊ばずに/ }))
    expect(screen.getAllByRole('link').map((link) => link.getAttribute('href'))).toEqual(
      Object.values(homeContent.wispWorks).map(({ slug }) => `/works/${slug}/`),
    )
    await user.click(screen.getByRole('button', { name: 'ゲームに戻る' }))
    expect(screen.queryAllByRole('link')).toHaveLength(0)
  })

  it('タブの再表示で作品を復元し、もう一度遊ぶと初期状態に戻せる', async () => {
    const user = userEvent.setup()
    saveGame({ ...initialGame, fire: 100, levels: { coal: 1, candy: 1, ghost: 2, medal: 1 } })
    render(game)
    expect(screen.getByRole('link', { name: /夏のブース/ })).toHaveAttribute(
      'href',
      '/works/vket-2026-summer/',
    )
    expect(screen.queryByRole('button', { name: /を強化/ })).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'もう一度遊ぶ' }))
    expect(screen.queryAllByRole('link')).toHaveLength(0)
    fireEvent(window, new Event('pagehide'))
    expect(loadGame()).toBeUndefined()
  })

  it('強化で自動生産が増え、残高不足や最大レベルでは消費しない', () => {
    expect(play(initialGame, 'ghost')).toEqual(initialGame)
    const upgraded = play({ ...initialGame, fire: cost('ghost', 0) }, 'ghost')
    expect(upgraded.fire).toBe(0)
    expect(play(upgraded, 'tick').fire).toBeGreaterThan(0)
    expect(production(upgraded)).toBeGreaterThan(production(initialGame))
    const capped = {
      ...initialGame,
      fire: 100000,
      levels: { ...initialGame.levels, ghost: maxLevel },
    }
    expect(play(capped, 'ghost')).toEqual(capped)
  })
})

import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { works } from '../content/works'
import { ManaHero } from './ManaHero'
import { goal, startGame } from './mana-game'

const key = 'leftonbo:trehot-mana:v2'
const previousKey = 'leftonbo:trehot-mana:v1'

afterEach(() => {
  cleanup()
  vi.useRealTimers()
  vi.restoreAllMocks()
  localStorage.removeItem(key)
  localStorage.removeItem(previousKey)
})

function play() {
  const view = render(<ManaHero works={works}>自己紹介</ManaHero>)
  fireEvent.click(screen.getByRole('button', { name: 'トレホットにタッチ' }))
  return view
}

it('1分ごとと終了時に保存し、再度タッチすると保存したところから遊べる', () => {
  vi.useFakeTimers()
  const save = vi.spyOn(Storage.prototype, 'setItem')
  const view = play()
  const tap = screen.getByRole('button', { name: /タッチ・長押し/ })
  fireEvent.click(tap)
  act(() => vi.advanceTimersByTime(59_000))
  expect(save).not.toHaveBeenCalled()
  act(() => vi.advanceTimersByTime(1000))
  expect(save).toHaveBeenCalledTimes(1)
  expect(JSON.parse(localStorage.getItem(key)!).game.mana).toBe(2)
  fireEvent.click(tap)
  fireEvent.click(screen.getByRole('button', { name: /自己紹介に戻る/ }))
  expect(JSON.parse(localStorage.getItem(key)!).game.mana).toBe(3)
  view.unmount()
  play()
  expect(screen.getByLabelText('マナ 4')).toBeVisible()
})

it('マナ不足から長押しを続けると貯まるたびに購入し、離したら止まる', () => {
  vi.useFakeTimers()
  const game = {
    ...startGame(2.5),
    unlocked: 3,
    total: 100110,
    items: [10, 2, 1, 0].map((count) => ({ level: count ? 1 : 0, count })),
  }
  localStorage.setItem(key, JSON.stringify({ game, soundEnabled: false }))
  play()
  const button = screen.getByRole('button', { name: /妖精を購入/ })
  expect(button).toHaveAccessibleName(/貯まり次第購入/)
  fireEvent.pointerDown(button, { button: 0, isPrimary: true })
  function advanceUntil(condition: () => boolean) {
    for (let i = 0; i < 100 && !condition(); i++) act(() => vi.advanceTimersByTime(100))
    expect(condition()).toBe(true)
  }
  advanceUntil(() => button.textContent === '購入1000')
  advanceUntil(() => button.textContent === '購入10000')
  fireEvent.pointerUp(button)
  fireEvent.click(button, { detail: 1 })
  advanceUntil(() => button.getAttribute('aria-label')!.includes('長押しで連続購入'))
  act(() => vi.advanceTimersByTime(1000))
  expect(button).toHaveTextContent('購入10000')
})

it('メダルが見えた後、プレステージの解禁前後と次の周で案内が切り替わる', () => {
  vi.useFakeTimers()
  const state = {
    ...startGame(),
    total: 1e7,
    unlocked: 3,
    items: [1, 1, 1, 0].map((level) => ({ level, count: level })),
  }
  localStorage.setItem(key, JSON.stringify({ game: state, soundEnabled: true }))
  const view = play()
  expect(screen.getByRole('status')).toHaveTextContent(/さらに.*マナ.*貯めるとプレステージ可能/)
  expect(screen.queryByRole('button', { name: /プレステージ/ })).toBeNull()
  expect(screen.getByTitle('マナを毎秒1.0生産')).toBeVisible()
  expect(screen.getByTitle('妖精を毎秒2.0生産')).toBeVisible()
  expect(screen.getByTitle('クリスタル魚を毎秒3.0生産')).toBeVisible()
  view.unmount()
  localStorage.setItem(key, JSON.stringify({ game: { ...state, total: 9e8 }, soundEnabled: true }))
  const nextRound = play()
  expect(screen.getByRole('status')).toHaveTextContent('プレステージすると全ての生産力が上がる')
  const button = screen.getByRole('button', { name: /プレステージ/ })
  expect(button).toHaveTextContent('全アイテム倍率 x2.0（+1.0）')
  fireEvent.click(button)
  expect(button).toBeDisabled()
  expect(button).toHaveAccessibleName(/プレステージ.*あと.*44\.\d+億.*マナ/)
  const trehot = nextRound.container.querySelector('.trehot-stage')
  expect(trehot).toHaveAttribute('data-pose', 'prestige')
  expect(screen.getByText('全アイテム倍率')).toHaveTextContent('全アイテム倍率 x2.0')
  expect(screen.getByText('レインボーメダル')).toBeVisible()
  expect(screen.queryByText('まとめて強化')).toBeNull()
  expect(screen.getByRole('status')).toHaveTextContent('Infinity を目指せ！')
  expect(JSON.parse(localStorage.getItem(key)!).game.multiplier).toBeGreaterThan(1)
  act(() => vi.advanceTimersByTime(1500))
  expect(trehot).toHaveAttribute('data-pose', 'look')
})

it('解禁履歴のないセーブからでも周回後に作品とまとめ買い、購入数の選択を残す', () => {
  vi.useFakeTimers()
  const game = {
    mana: 1500,
    total: 1e11,
    multiplier: 2.5,
    items: Array.from({ length: 4 }, () => ({ level: 1, count: 1 })),
  }
  localStorage.setItem(key, JSON.stringify({ game, soundEnabled: false }))
  const view = play()
  const max = screen.getByRole('button', { name: 'MAX' })
  const fairy = screen.getByRole('button', { name: /妖精を購入/ })
  expect(fairy).toHaveTextContent('購入100')
  fireEvent.click(max)
  expect(fairy).toHaveAccessibleName(/妖精を購入 ×2、マナ1100/)
  fireEvent.click(fairy)
  expect(screen.getByText('Lv.3')).toBeVisible()
  const button = screen.getByRole('button', { name: /プレステージ/ })
  expect(button).toHaveTextContent('全アイテム倍率 x10.9（+8.4）')
  const all = screen.getByRole('button', { name: /まとめて強化/ })
  fireEvent.click(button)
  expect(all).toBeVisible()
  expect(fairy).toBeVisible()
  expect(screen.getAllByText('Lv.0')).toHaveLength(4)
  view.unmount()
  play()
  expect(screen.getByRole('button', { name: 'MAX', pressed: true })).toBeVisible()
  expect(screen.getByRole('button', { name: /プレステージ.*あと/ })).toBeDisabled()
  expect(screen.getAllByRole('link')).toHaveLength(4)
  expect(screen.getByRole('button', { name: /まとめて強化/ })).toBeVisible()
})

it('残りマナが貯まると同じボタンが有効になり、残量から倍率表示に替わる', () => {
  vi.useFakeTimers()
  const game = { ...startGame(2), total: 4_454_604_904 }
  localStorage.setItem(key, JSON.stringify({ game, soundEnabled: false }))
  play()
  const button = screen.getByRole('button', { name: /プレステージ/ })
  const tap = screen.getByRole('button', { name: /タッチ・長押し/ })
  expect(button).toBeDisabled()
  expect(button).toHaveAccessibleName(/あと.*2.*マナ/)
  fireEvent.click(tap)
  expect(button).toHaveAccessibleName(/あと.*1.*マナ/)
  fireEvent.click(tap)
  expect(button).toBeEnabled()
  expect(button).toHaveTextContent('全アイテム倍率 x4.0（+2.0）')
})

it('Infinityでも単品・MAX・まとめ買いができて、もう一度遊ぶと最初の一行に戻る', () => {
  vi.useFakeTimers()
  const game = {
    ...startGame(),
    mana: goal,
    total: goal,
    unlocked: 4,
    items: Array.from({ length: 4 }, () => ({ level: 1, count: 1 })),
  }
  localStorage.setItem(key, JSON.stringify({ game, soundEnabled: false }))
  play()
  act(() => vi.advanceTimersByTime(1100))
  expect(screen.getByText('黒おばけ', { selector: 'strong' }).parentElement).toHaveTextContent('×6')
  const fairy = screen.getByRole('button', { name: /妖精を購入/ })
  fireEvent.click(fairy)
  expect(screen.getByText('Lv.2')).toBeVisible()
  fireEvent.click(screen.getByRole('button', { name: 'MAX' }))
  fireEvent.click(fairy)
  expect(fairy).toBeDisabled()
  fireEvent.click(screen.getByRole('button', { name: /まとめて強化/ }))
  expect(screen.getAllByRole('button', { name: /は上限です/ })).toHaveLength(4)
  expect(screen.getByRole('button', { name: /まとめて強化/ })).toBeDisabled()
  expect(screen.getByText('Infinity')).toBeVisible()
  expect(screen.getByRole('button', { name: /プレステージ.*Infinity/ })).toBeDisabled()
  fireEvent.click(screen.getByRole('button', { name: 'もう一度遊ぶ' }))
  expect(screen.queryByText('クリスタル魚')).toBeNull()
  expect(screen.queryByRole('button', { name: /プレステージ/ })).toBeNull()
  expect(screen.getByLabelText('マナ 0')).toBeVisible()
})

it('旧価格の妖精を持つセーブから、購入済みの分も含めた累計を復元する', () => {
  vi.useFakeTimers()
  const game = {
    mana: 0,
    best: 5,
    multiplier: 1,
    items: [1, 0, 0, 0].map((level) => ({ level, count: level })),
  }
  const original = JSON.stringify({ game, soundEnabled: false })
  localStorage.setItem(previousKey, original)
  play()
  expect(screen.getByText('クリスタル魚')).toBeVisible()
  fireEvent.click(screen.getByRole('button', { name: /自己紹介に戻る/ }))
  const saved = JSON.parse(localStorage.getItem(key)!)
  expect(saved.game.total).toBeCloseTo(7.05)
  expect(saved.soundEnabled).toBe(false)
  expect(localStorage.getItem(previousKey)).toBe(original)
})

it('壊れた保存データや書き込み禁止でゲームが止まらない', () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
  localStorage.setItem(
    key,
    JSON.stringify({ game: { ...startGame(), items: [] }, soundEnabled: true }),
  )
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new DOMException('quota', 'QuotaExceededError')
  })
  play()
  expect(screen.getByLabelText('マナ 1')).toBeVisible()
  fireEvent.click(screen.getByRole('button', { name: /自己紹介に戻る/ }))
  expect(warn).toHaveBeenCalledWith('マナ集めの進捗を保存できません。', expect.any(DOMException))
  expect(screen.getByRole('button', { name: 'トレホットにタッチ' })).toBeVisible()
})

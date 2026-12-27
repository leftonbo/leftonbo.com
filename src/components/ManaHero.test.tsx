import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { works } from '../content/works'
import { ManaHero } from './ManaHero'
import { startGame } from './mana-game'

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
  advanceUntil(() => button.textContent === '購入1,000')
  advanceUntil(() => button.textContent === '購入1e4')
  fireEvent.pointerUp(button)
  fireEvent.click(button, { detail: 1 })
  advanceUntil(() => button.getAttribute('aria-label')!.includes('長押しで連続購入'))
  act(() => vi.advanceTimersByTime(1000))
  expect(button).toHaveTextContent('購入1e4')
})

it('メダルが見えた後、プレステージの解禁前後と次の周で案内が切り替わる', () => {
  vi.useFakeTimers()
  const state = {
    ...startGame(),
    total: 1e7,
    items: [1, 1, 1, 0].map((level) => ({ level, count: level })),
  }
  localStorage.setItem(key, JSON.stringify({ game: state, soundEnabled: true }))
  const view = play()
  expect(screen.getByRole('status')).toHaveTextContent(/さらに.*マナ.*貯めるとプレステージ可能/)
  expect(screen.queryByRole('button', { name: /プレステージ/ })).toBeNull()
  expect(screen.getByTitle('マナを毎秒1生産')).toBeVisible()
  expect(screen.getByTitle('妖精を毎秒2生産')).toBeVisible()
  expect(screen.getByTitle('クリスタル魚を毎秒3生産')).toBeVisible()
  view.unmount()
  localStorage.setItem(key, JSON.stringify({ game: { ...state, total: 9e8 }, soundEnabled: true }))
  const nextRound = play()
  expect(screen.getByRole('status')).toHaveTextContent('プレステージすると全ての生産力が上がる')
  const button = screen.getByRole('button', { name: /プレステージ/ })
  const next = button.textContent.match(/リセットして全アイテム倍率 (x[\d.]+)/)?.[1]
  expect(next).toBeDefined()
  fireEvent.click(button)
  const trehot = nextRound.container.querySelector('.trehot-stage')
  expect(trehot).toHaveAttribute('data-pose', 'prestige')
  expect(screen.getByText('全アイテム倍率')).toHaveTextContent('全アイテム倍率 ' + next)
  expect(screen.getByRole('status')).toHaveTextContent('Infinity を目指せ！')
  expect(JSON.parse(localStorage.getItem(key)!).game.multiplier).toBeGreaterThan(1)
  act(() => vi.advanceTimersByTime(1500))
  expect(trehot).toHaveAttribute('data-pose', 'look')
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

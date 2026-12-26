import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { works } from '../content/works'
import { ManaHero } from './ManaHero'
import { startGame } from './mana-game'

const key = 'leftonbo:trehot-mana:v1'

afterEach(() => {
  cleanup()
  vi.useRealTimers()
  vi.restoreAllMocks()
  localStorage.removeItem(key)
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

it('メダルの購入後、プレステージの解禁前後と次の周で案内が切り替わる', () => {
  vi.useFakeTimers()
  const state = {
    ...startGame(),
    best: 1e9,
    items: Array.from({ length: 4 }, () => ({ level: 1, count: 1 })),
  }
  localStorage.setItem(key, JSON.stringify({ game: state, soundEnabled: true }))
  const view = play()
  expect(screen.getByRole('status')).toHaveTextContent(/さらに.*マナ.*貯めるとプレステージ可能/)
  expect(screen.queryByRole('button', { name: /プレステージ/ })).toBeNull()
  expect(screen.getByTitle('マナを毎秒4生産')).toBeVisible()
  expect(screen.getByTitle('妖精を毎秒8生産')).toBeVisible()
  expect(screen.getByTitle('クリスタル魚を毎秒12生産')).toBeVisible()
  expect(screen.getByTitle('黒おばけを毎秒20生産')).toBeVisible()
  view.unmount()
  localStorage.setItem(key, JSON.stringify({ game: { ...state, best: 1e14 }, soundEnabled: true }))
  play()
  expect(screen.getByRole('status')).toHaveTextContent('プレステージすると全ての生産力が上がる')
  const button = screen.getByRole('button', { name: /プレステージ/ })
  const next = button.textContent.match(/リセットして全アイテム倍率 (x[\d.]+)/)?.[1]
  expect(next).toBeDefined()
  fireEvent.click(button)
  expect(screen.getByText('全アイテム倍率')).toHaveTextContent('全アイテム倍率 ' + next)
  expect(screen.getByRole('status')).toHaveTextContent('Infinity を目指せ！')
  expect(JSON.parse(localStorage.getItem(key)!).game.multiplier).toBeGreaterThan(1)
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

import { expect, it } from 'vitest'
import {
  buyAll,
  goal,
  prestige,
  price,
  production,
  startGame,
  tap,
  tick,
  upgrade,
} from './mana-game'

it('順番に仲間を呼び、上位から下位を経てマナがたまる', () => {
  const initial = { ...startGame(), mana: 1e6 }
  expect(upgrade(initial, 1)).toBe(initial)
  const fairy = upgrade(initial, 0)
  expect(fairy.mana).toBeLessThan(price(fairy, 0))
  const fish = upgrade(fairy, 1)
  const later = tick(fish, 1)
  expect(production(later, 0)).toBeGreaterThan(production(fish, 0))
  expect(later.mana).toBeGreaterThan(fish.mana)
})

it('プレステージで周回をリセットし、次の周の生産とタッチに倍率を引き継ぐ', () => {
  const first = upgrade({ ...startGame(), mana: 50 }, 0)
  expect(prestige(first)).toBe(first)
  const second = prestige({ ...first, best: 1e12 })
  expect(second.mana).toBe(0)
  expect(production(second, 0)).toBe(0)
  expect(tap(second).mana).toBeGreaterThan(tap(first).mana - first.mana)
  expect(production(upgrade({ ...second, mana: 50 }, 0), 0)).toBeGreaterThan(production(first, 0))
  expect(prestige(second)).toBe(second)
})

it('タッチと強化でInfinityまで到達し、数値が壊れずに止まる', () => {
  let state = startGame()
  for (let i = 0; i < 4000 && state.mana < goal; i++) {
    state = tick(state, 0.1)
    if (i % 2 === 0) state = tap(state)
    if (i % 5 === 0) state = buyAll(state)
  }
  expect(state.mana).toBe(goal)
  expect(state.items.every((item) => Number.isFinite(item.count) && item.level > 0)).toBe(true)
  expect(tick(state, 1)).toBe(state)
  expect(buyAll(state)).toBe(state)
  expect(prestige(state)).toBe(state)
})

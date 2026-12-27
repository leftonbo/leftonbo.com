import { expect, it } from 'vitest'
import {
  buyAll,
  canPrestige,
  costLimit,
  formatAmount,
  formatMultiplier,
  formatRate,
  goal,
  manaUntilPrestige,
  nextMultiplier,
  prestige,
  price,
  production,
  purchaseQuote,
  startGame,
  tap,
  tick,
  upgrade,
} from './mana-game'

it('単独の購入では1レベルだけ、まとめて強化では上位から買えるだけ買う', () => {
  const initial = { ...startGame(), mana: 210, total: 210 }
  expect(upgrade(initial, 1)).toBe(initial)
  const fairy = upgrade(initial, 0)
  expect(fairy.mana).toBe(200)
  expect(price(fairy, 0)).toBe(100)
  const all = buyAll(fairy)
  expect(all.mana).toBe(0)
  expect(all.total).toBe(210)
  expect(all.items.map((item) => item.level)).toEqual([2, 1, 0, 0])
  expect(production(all, 0)).toBe(6)
  expect(buyAll({ ...fairy, mana: 100 }).items.map((item) => item.level)).toEqual([1, 1, 0, 0])
})

it('高レベルの購入境界でもまとめて強化と単品購入の結果が一致する', () => {
  const mana = 1.111111111111111e26
  const initial = { ...startGame(), mana, total: mana }
  let single = initial
  for (let i = 0; i < 26; i++) single = upgrade(single, 0)
  expect(buyAll(initial)).toEqual(single)
})

it('同じフレームの上位の生産分を下位からマナまで順に反映する', () => {
  const state = { ...startGame(), items: Array.from({ length: 4 }, () => ({ level: 1, count: 1 })) }
  const later = tick(state, 1 / 60)
  const ghosts = 1 + 5 / 60
  const fish = 1 + (3 * ghosts) / 60
  const fairies = 1 + (2 * fish) / 60
  expect(later.mana).toBeCloseTo(fairies / 60, 12)
  expect(later.total).toBe(later.mana)
  expect(state.items[0]!.count).toBe(1)
})

it('プレステージには周回中の累計による2倍以上の倍率が必要で、タッチの固定分には掛からない', () => {
  const first = { ...startGame(), total: 895_241_961 }
  expect(prestige(first)).toBe(first)
  expect(canPrestige({ ...first, total: first.total + 1 })).toBe(true)
  const ready = { ...first, total: 1e9 }
  expect(canPrestige(ready)).toBe(true)
  const second = prestige(ready)
  expect(second.multiplier).toBeCloseTo(2.10352062676, 9)
  expect(second.mana).toBe(0)
  expect(second.total).toBe(0)
  expect(tap(second).mana).toBe(1)
  const fairy = upgrade({ ...second, mana: 10, total: 10 }, 0)
  expect(tap(fairy).mana).toBeCloseTo(2 + second.multiplier * 0.05)
  const short = { ...second, total: 2e9 }
  expect(nextMultiplier(short)).toBeGreaterThan(second.multiplier)
  expect(prestige(short)).toBe(short)
  expect(canPrestige({ ...second, total: 1e10 })).toBe(true)
})

it('次の倍率までの残量は購入で増えず、必要な累計が上限を超えるときは残量を返さない', () => {
  const game = { ...startGame(2.5), mana: 100, total: 8_014_581_700 }
  const more = manaUntilPrestige(game)
  expect(more).toBe(5)
  expect(manaUntilPrestige(upgrade(game, 0))).toBe(more)
  expect(manaUntilPrestige({ ...game, total: game.total + 4.3 })).toBe(1)
  expect(manaUntilPrestige({ ...game, total: game.total + 4.4 })).toBe(0)
  expect(manaUntilPrestige(startGame(50_000))).toBeNull()
})

it('5桁まで桁区切りを入れず、毎秒量と倍率は整数部4桁まで小数を表示する', () => {
  expect(formatAmount(12345)).toBe('12345')
  expect(formatAmount(99999)).toBe('99999')
  expect(formatRate(1234)).toBe('1234.0')
  expect(formatRate(1234.5)).toBe('1234.5')
  expect(formatMultiplier(2)).toBe('x2.0')
  expect(formatMultiplier(1234.5)).toBe('x1234.5')
  expect(formatRate(9999.99)).toBe('10000')
  expect(formatRate(12345.6)).toBe('12345')
})

it('6桁以上は有効数字4桁で極までの万進表記を使い、その先は指数で表示する', () => {
  expect(formatAmount(100000)).toBe('10.00万')
  expect(formatAmount(123000)).toBe('12.30万')
  expect(formatAmount(123400)).toBe('12.34万')
  expect(formatAmount(6045000000)).toBe('60.45億')
  expect(formatAmount(99999999)).toBe('1.000億')
  expect(formatRate(9.999e23)).toBe('9999垓')
  expect(formatAmount(1e24)).toBe('1.000杼')
  expect(formatAmount(1.234e48)).toBe('1.234極')
  expect(formatAmount(1e52)).toBe('1.000e52')
  expect(formatAmount(1.23e104)).toBe('1.230e104')
  expect(formatAmount(1.7976e308)).toBe('1.798e308')
  expect(formatAmount(goal)).toBe('∞')
})

it('MAXの表示と支払いが一致し、指定したアイテムだけを強化する', () => {
  const initial = { ...startGame(), mana: 1119, total: 1119 }
  const quote = purchaseQuote(initial, 0, 'max')
  expect(quote).toMatchObject({ quantity: 3, cost: 1110 })
  const bought = upgrade(initial, 0, 'max')
  expect(bought.mana).toBe(initial.mana - quote.cost)
  expect(bought.items.map((item) => item.level)).toEqual([3, 0, 0, 0])
  expect(upgrade(bought, 0, 'max')).toBe(bought)
})

it('プレステージ後は開いた行から先に買い直せて、未解禁の行は買えない', () => {
  const first = upgrade({ ...startGame(), mana: 10, total: 1e10 }, 0)
  const second = { ...prestige(first), mana: 1e6, total: 1e6 }
  expect(upgrade(second, 2)).toBe(second)
  const fish = upgrade(second, 1)
  expect(fish.items[0]!.level).toBe(0)
  expect(tick(fish, 1).items[0]!.count).toBeGreaterThan(0)
})

it('複数回のプレステージでInfinityまで到達した後もマナを減らさず生産と強化を続ける', () => {
  let state = startGame()
  const targets = [1e11, 1e18, 1e40]
  for (let i = 0; i < 6000 && state.mana < goal; i++) {
    state = tick(state, 0.1)
    if (targets.length && state.mana >= targets[0]!) {
      state = prestige(state)
      targets.shift()
    }
    if (i % 2 === 0) state = tap(state)
    if (i % 5 === 0) state = buyAll(state)
  }
  expect(targets).toHaveLength(0)
  expect(state.mana).toBe(goal)
  expect(state.items.every((item) => Number.isFinite(item.count) && item.level > 0)).toBe(true)
  expect(prestige(state)).toBe(state)
  const later = tick(state, 1)
  expect(later.items[2]!.count).toBeGreaterThan(state.items[2]!.count)
  expect(later.mana).toBe(goal)
  const maxed = buyAll(later)
  expect(maxed.mana).toBe(goal)
  maxed.items.forEach((_, i) => expect(price(maxed, i)).toBeGreaterThan(costLimit))
  expect(buyAll(maxed)).toBe(maxed)
  expect(tick(maxed, 1).items.every((item) => Number.isFinite(item.count))).toBe(true)
})

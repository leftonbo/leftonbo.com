export const upgrades = [
  { name: '妖精', slug: 'infiroad', cost: 5, factor: 10, rate: 1 },
  {
    name: 'クリスタル魚',
    slug: 'tonbo-battlefield-the-two-bases',
    cost: 100,
    factor: 100,
    rate: 2,
  },
  { name: '黒おばけ', slug: 'biter-spectre', cost: 1e5, factor: 1000, rate: 3 },
  { name: 'レインボーメダル', slug: 'massive-medal-pusher', cost: 1e9, factor: 1e5, rate: 5 },
] as const

export type ManaGame = {
  mana: number
  best: number
  multiplier: number
  items: { level: number; count: number }[]
}

export const goal = 1e308

export function startGame(multiplier = 1): ManaGame {
  return { mana: 0, best: 0, multiplier, items: upgrades.map(() => ({ level: 0, count: 0 })) }
}

export function price(game: ManaGame, index: number) {
  const { cost, factor } = upgrades[index]!
  return cost * factor ** game.items[index]!.level
}

// 短編用に夏の生産速度を4倍、レベルごとの伸びを3倍から3.15倍に調整。
export function production(game: ManaGame, index: number) {
  const { level, count } = game.items[index]!
  return Math.min(goal, upgrades[index]!.rate * 4 * 3.15 ** (level - 1) * count * game.multiplier)
}

// 初周はメダル購入後にもう一段階ためる。倍率そのものは従来の最高所持量で決める。
export function nextMultiplier(game: ManaGame) {
  if (game.multiplier === 1 && game.best < 1e11) return 1
  return (10 + Math.floor(Math.log2(Math.max(1, game.best / 1e8)) ** 2)) / 10
}

function earn(game: ManaGame, amount: number) {
  const mana = Math.min(goal, game.mana + amount)
  return { ...game, mana, best: Math.max(mana, game.best) }
}

export function tapGain(game: ManaGame) {
  return game.multiplier * (1 + game.items[0]!.level) + production(game, 0) * 0.05
}

export function tap(game: ManaGame) {
  return earn(game, tapGain(game))
}

// 夏のブースと同じく、上位の生産分は次の更新から下位の生産に加わる。
export function tick(game: ManaGame, seconds: number) {
  if (!game.items[0]!.level || game.mana >= goal) return game
  const items = game.items.map((item, i) =>
    i === upgrades.length - 1
      ? item
      : {
          ...item,
          count: Math.min(goal, item.count + production(game, i + 1) * seconds),
        },
  )
  return earn({ ...game, items }, production(game, 0) * seconds)
}

export function upgrade(game: ManaGame, index: number) {
  if (game.mana >= goal || (index > 0 && !game.items[index - 1]!.level)) return game
  let mana = game.mana
  const item = { ...game.items[index]! }
  // 価格は購入ごとに10倍以上。Infinityに届くまでの全レベル数がループの上限になる。
  for (let cost = price(game, index); cost <= mana; cost *= upgrades[index]!.factor) {
    mana -= cost
    item.level++
    item.count++
  }
  if (item.level === game.items[index]!.level) return game
  return { ...game, mana, items: game.items.map((current, i) => (i === index ? item : current)) }
}

export function buyAll(game: ManaGame) {
  return upgrades.reduceRight((state, _, index) => upgrade(state, index), game)
}

export function prestige(game: ManaGame) {
  const next = nextMultiplier(game)
  return next > game.multiplier && game.mana < goal ? startGame(next) : game
}

export function formatAmount(amount: number) {
  if (amount >= goal) return '∞'
  if (amount < 10000) return Math.floor(amount).toLocaleString('en-US')
  return amount.toExponential(1).replace('.0e+', 'e').replace('e+', 'e')
}

const rateFormatter = new Intl.NumberFormat('en-US', { maximumFractionDigits: 1 })

export function formatRate(amount: number) {
  return amount < 10000 ? rateFormatter.format(amount) : formatAmount(amount)
}

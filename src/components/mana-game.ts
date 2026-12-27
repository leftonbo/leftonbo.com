export const upgrades = [
  { name: '妖精', slug: 'infiroad', cost: 10, factor: 10, rate: 1 },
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
  total: number
  multiplier: number
  // 購入して作品を解禁した種類数。プレステージ後も次の一種類まで表示する。
  unlocked: number
  items: { level: number; count: number }[]
}

export type BuyMode = 'one' | 'max'

// ブースでは倍精度のオーバーフローでクリア。JSONで保存できる最大値をその印にする。
export const goal = Number.MAX_VALUE
export const costLimit = 1e308
// Vket 2026 Summer の入稿シーンで設定したヒートガンの発射間隔（ミリ秒）。
export const shotInterval = 115.384616

export function startGame(multiplier = 1): ManaGame {
  return {
    mana: 0,
    total: 0,
    multiplier,
    unlocked: 0,
    items: upgrades.map(() => ({ level: 0, count: 0 })),
  }
}

function priceAtLevel(index: number, level: number) {
  const { cost, factor } = upgrades[index]!
  return cost * factor ** level
}

export function price(game: ManaGame, index: number) {
  return priceAtLevel(index, game.items[index]!.level)
}

export function production(game: ManaGame, index: number) {
  const { level, count } = game.items[index]!
  return upgrades[index]!.rate * 3 ** (level - 1) * count * game.multiplier
}

export function nextMultiplier(game: ManaGame) {
  const total = Math.min(game.total, costLimit)
  // 解禁境界の丸めをブース版の IncrementalUtility.Log2 とそろえる。
  const power = Math.log(Math.max(1, total / 1e8)) / Math.LN2
  return 1 + 0.1 * power ** 2
}

export function canPrestige(game: ManaGame) {
  // 倍率は累計に対して単調増加するので、2倍に届けば前周の累計も超えている。
  return game.mana < goal && nextMultiplier(game) >= 2 * game.multiplier
}

function earn(game: ManaGame, amount: number) {
  return {
    ...game,
    mana: Math.min(goal, game.mana + amount),
    total: Math.min(goal, game.total + amount),
  }
}

export function tapGain(game: ManaGame) {
  return 1 + game.items[0]!.level + production(game, 0) * 0.05
}

export function tap(game: ManaGame) {
  return earn(game, tapGain(game))
}

export function tick(game: ManaGame, seconds: number) {
  if (!game.items.some((item) => item.level > 0) || seconds <= 0) return game
  // 表示の更新間隔に依存しないよう、ブースの上位から下位への連鎖を60fps相当で進める。
  const steps = Math.max(1, Math.round(seconds * 60))
  const dt = seconds / steps
  let next = { ...game, items: game.items.map((item) => ({ ...item })) }
  for (let step = 0; step < steps; step++) {
    for (let i = upgrades.length - 1; i > 0; i--) {
      const lower = next.items[i - 1]!
      lower.count = Math.min(goal, lower.count + production(next, i) * dt)
    }
    if (next.mana < goal) next = earn(next, production(next, 0) * dt)
  }
  return next
}

export function purchaseQuote(game: ManaGame, index: number, mode: BuyMode) {
  const unit = price(game, index)
  let cost = 0
  let quantity = 0
  let remaining = game.mana
  // 前の価格に倍率を掛け続けると、丸めによって単品購入と買える個数がずれる。
  let next = unit
  while (next <= remaining && next <= costLimit) {
    if (remaining < goal) remaining -= next
    cost += next
    quantity++
    if (mode === 'one') break
    next = priceAtLevel(index, game.items[index]!.level + quantity)
  }
  // 所持マナが足りない間は、次に一つ買うための価格を案内する。
  return { quantity, cost: quantity ? cost : unit, remaining }
}

export function upgrade(game: ManaGame, index: number, mode: BuyMode = 'one') {
  if (index > game.unlocked) return game
  const { quantity, remaining } = purchaseQuote(game, index, mode)
  if (!quantity) return game
  const items = game.items.map((item, i) =>
    i === index ? { level: item.level + quantity, count: item.count + quantity } : item,
  )
  return { ...game, mana: remaining, items, unlocked: Math.max(game.unlocked, index + 1) }
}

export function buyAll(game: ManaGame) {
  return upgrades.reduceRight((state, _, index) => upgrade(state, index, 'max'), game)
}

export function prestige(game: ManaGame) {
  return canPrestige(game) ? { ...startGame(nextMultiplier(game)), unlocked: game.unlocked } : game
}

export function formatMultiplier(value: number) {
  return 'x' + Math.round(value * 10) / 10
}

export function prestigeLabel(game: ManaGame) {
  const next = nextMultiplier(game)
  return `${formatMultiplier(next)}（+${Math.round((next - game.multiplier) * 10) / 10}）`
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

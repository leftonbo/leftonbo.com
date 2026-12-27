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

const prestigeBase = 1e8
const prestigeFactor = 0.1
const prestigeGrowth = 2

function multiplierAt(total: number) {
  // 解禁境界の丸めをブース版の IncrementalUtility.Log2 とそろえる。
  const power = Math.log(Math.max(1, total / prestigeBase)) / Math.LN2
  return 1 + prestigeFactor * power ** 2
}

export function nextMultiplier(game: ManaGame) {
  return multiplierAt(Math.min(game.total, costLimit))
}

export function canPrestige(game: ManaGame) {
  // 倍率は累計に対して単調増加するので、2倍に届けば前周の累計も超えている。
  return game.mana < goal && nextMultiplier(game) >= prestigeGrowth * game.multiplier
}

export function manaUntilPrestige(game: ManaGame) {
  if (canPrestige(game)) return 0
  const required = prestigeGrowth * game.multiplier
  if (game.mana >= goal || required > multiplierAt(costLimit)) return null
  // 倍率の式を逆算する。購入で減る所持量ではなく、この周で稼いだ累計を使う。
  const target = prestigeBase * 2 ** Math.sqrt((required - 1) / prestigeFactor)
  return Math.max(1, Math.ceil(Math.min(costLimit, target) - game.total))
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
  return 'x' + formatRate(value)
}

export function prestigeLabel(game: ManaGame) {
  const next = nextMultiplier(game)
  return `${formatMultiplier(next)}（+${formatRate(next - game.multiplier)}）`
}

// 10^24 には見出し・本文の両書体に収録されている「杼」を使う。
const units = ['', '万', '億', '兆', '京', '垓', '杼', '穣', '溝', '澗', '正', '載', '極']

export function formatAmount(amount: number) {
  if (amount >= goal) return '∞'
  if (amount < 100_000) return String(Math.floor(amount))
  // 単位を決める前に有効数字4桁に丸め、桁上がりを次の単位に送る。
  const [digits, power] = amount.toExponential(3).split('e+')
  const exponent = Number(power)
  const unit = units[Math.floor(exponent / 4)]
  if (!unit) return Number(digits) + 'e' + exponent
  const value = Number(digits) * 10 ** (exponent % 4)
  return Number(value.toPrecision(4)) + unit
}

const rateFormatter = new Intl.NumberFormat('en-US', {
  maximumFractionDigits: 1,
  useGrouping: false,
})

export function formatRate(amount: number) {
  return amount < 10000 ? rateFormatter.format(amount) : formatAmount(amount)
}

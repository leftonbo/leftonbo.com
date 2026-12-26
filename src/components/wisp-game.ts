import { wispItems, type WispItem } from '../content/types'

export const upgrades = {
  coal: { name: '石炭', cost: 3, production: 1 },
  candy: { name: 'マシュマロ', cost: 18, production: 3 },
  ghost: { name: 'おばけ', cost: 60, production: 8 },
  medal: { name: 'メダル', cost: 180, production: 20 },
} as const

export const maxLevel = 3

export interface Game {
  fire: number
  levels: Record<WispItem, number>
  preview: boolean
}

export const initialGame: Game = {
  fire: 0,
  levels: { coal: 0, candy: 0, ghost: 0, medal: 0 },
  preview: false,
}

const sessionKey = 'leftonbo.wisp.v1'

export function loadGame(): Game | undefined {
  try {
    const saved = sessionStorage.getItem(sessionKey)
    if (!saved) return
    const game = JSON.parse(saved) as Game
    if (
      Number.isSafeInteger(game?.fire) &&
      game.fire >= 0 &&
      typeof game.preview === 'boolean' &&
      wispItems.every((id) => {
        const level = game.levels?.[id]
        return Number.isInteger(level) && level >= 0 && level <= maxLevel
      })
    )
      return game
  } catch {
    console.warn('前回のウィスプの状態を読み込めませんでした。')
  }
}

export function saveGame(game: Game) {
  try {
    if (game === initialGame) sessionStorage.removeItem(sessionKey)
    else sessionStorage.setItem(sessionKey, JSON.stringify(game))
  } catch {
    console.warn('このタブではウィスプの状態を保存できません。')
  }
}

export function cost(item: WispItem, level: number) {
  return upgrades[item].cost * 4 ** level
}

export function production({ levels }: Game) {
  return wispItems.reduce((total, id) => total + upgrades[id].production * levels[id], 0)
}

export function heatPower({ levels }: Game) {
  return 1 + wispItems.reduce((total, id) => total + levels[id], 0)
}

export function play(
  game: Game,
  action: 'heat' | 'tick' | 'reset' | 'preview' | WispItem | Game,
): Game {
  if (typeof action === 'object') return action
  if (action === 'reset') return initialGame
  if (action === 'preview') return { ...game, preview: !game.preview }
  if (action === 'heat' || action === 'tick') {
    const gain = action === 'heat' ? heatPower(game) : production(game)
    return { ...game, fire: game.fire + gain }
  }
  const level = game.levels[action]
  const price = cost(action, level)
  if (game.fire < price || level >= maxLevel) return game
  return { ...game, fire: game.fire - price, levels: { ...game.levels, [action]: level + 1 } }
}

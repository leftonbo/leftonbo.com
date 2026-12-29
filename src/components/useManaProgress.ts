import { useEffect, useEffectEvent, useState } from 'react'
import { costLimit, goal, startGame, upgrades, type BuyMode, type ManaGame } from './mana-game'
import { useManaSound } from './useManaSound'

const key = 'leftonbo:trehot-mana:v2'
const previousKey = 'leftonbo:trehot-mana:v1'
type Progress = { game: ManaGame; soundEnabled: boolean; mode: BuyMode }

function validAmount(value: unknown): value is number {
  return typeof value === 'number' && value >= 0 && value <= goal
}

function parseProgress(value: unknown, legacy: boolean): Progress | undefined {
  if (!value || typeof value !== 'object') return
  const {
    game,
    soundEnabled,
    mode = 'one',
  } = value as {
    game?: ManaGame & { best?: number }
    soundEnabled?: boolean
    mode?: BuyMode
  }
  const earned = legacy ? game?.best : game?.total
  if (
    !game ||
    typeof soundEnabled !== 'boolean' ||
    (mode !== 'one' && mode !== 'max') ||
    !validAmount(game.mana) ||
    !validAmount(earned) ||
    game.mana > earned ||
    !validAmount(game.multiplier) ||
    game.multiplier < 1 ||
    game.multiplier > 1e6 ||
    !Array.isArray(game.items) ||
    game.items.length !== upgrades.length
  )
    return

  // 以前のセーブには解禁履歴がないため、現周で購入済みの作品から復元する。
  const unlocked = game.unlocked
  if (
    unlocked !== undefined &&
    (!Number.isInteger(unlocked) || unlocked < 0 || unlocked > upgrades.length)
  )
    return
  let bought = 0
  let total = game.mana
  for (const [i, item] of game.items.entries()) {
    if (
      !item ||
      !Number.isInteger(item.level) ||
      item.level < 0 ||
      !validAmount(item.count) ||
      item.count < item.level ||
      (unlocked === undefined && item.level === 0 && item.count !== 0)
    )
      return
    if (item.level === 0) continue
    const { cost, factor } = upgrades[i]!
    if (unlocked === undefined && i !== bought) return
    bought = i + 1
    if (cost * factor ** (item.level - 1) > costLimit) return
    if (legacy) {
      // 旧版は最高所持量しか記録していない。所持マナに旧価格での購入額を戻す。
      const firstCost = i === 0 ? 5 : cost
      if (firstCost * factor ** (item.level - 1) > earned) return
      for (let level = 0; level < item.level; level++) total += firstCost * factor ** level
    }
  }
  if (unlocked !== undefined && unlocked < bought) return
  if (game.items.some((item, i) => i >= bought && item.count > 0)) return
  if (!legacy) return { game: { ...game, unlocked: unlocked ?? bought }, soundEnabled, mode }
  const mana = game.mana >= costLimit ? goal : game.mana
  return {
    game: {
      mana,
      multiplier: game.multiplier,
      unlocked: bought,
      items: game.items,
      total: Math.min(goal, Math.max(mana, total, earned)),
    },
    soundEnabled,
    mode,
  }
}

function loadProgress(): Progress {
  const fresh: Progress = { game: startGame(), soundEnabled: true, mode: 'one' }
  if (typeof window === 'undefined') return fresh
  try {
    const current = window.localStorage.getItem(key)
    const raw = current ?? window.localStorage.getItem(previousKey)
    if (raw === null) return fresh
    const saved = parseProgress(JSON.parse(raw), current === null)
    if (saved) return saved
    console.warn('マナ集めの保存データが不正なため、最初から始めます。')
  } catch (error) {
    console.warn('マナ集めの保存データを読み込めません。', error)
  }
  return fresh
}

export function useManaProgress(active: boolean) {
  const [initial] = useState(loadProgress)
  const [game, setGame] = useState(initial.game)
  const [mode, setMode] = useState(initial.mode)
  const sound = useManaSound(initial.soundEnabled)
  const cleared = game.mana >= goal
  const save = useEffectEvent(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify({ game, soundEnabled: sound.enabled, mode }))
    } catch (error) {
      console.warn('マナ集めの進捗を保存できません。', error)
    }
  })

  useEffect(() => {
    if (!active) return
    const timer = window.setInterval(() => {
      if (!document.hidden) save()
    }, 60_000)
    function onVisibility() {
      if (document.hidden) save()
    }
    function onPageHide() {
      if (!document.hidden) save()
    }
    document.addEventListener('visibilitychange', onVisibility)
    window.addEventListener('pagehide', onPageHide)
    return () => {
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', onVisibility)
      window.removeEventListener('pagehide', onPageHide)
      save()
    }
  }, [active])
  const saveMilestone = useEffectEvent(() => {
    if (active) save()
  })
  useEffect(() => {
    saveMilestone()
  }, [cleared, game.multiplier, sound.enabled, mode])
  return { game, setGame, sound, cleared, mode, setMode }
}

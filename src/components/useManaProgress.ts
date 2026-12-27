import { useEffect, useEffectEvent, useState } from 'react'
import { costLimit, goal, startGame, upgrades, type ManaGame } from './mana-game'
import { useManaSound } from './useManaSound'

const key = 'leftonbo:trehot-mana:v2'
const previousKey = 'leftonbo:trehot-mana:v1'
type Progress = { game: ManaGame; soundEnabled: boolean }

function validAmount(value: unknown): value is number {
  return typeof value === 'number' && value >= 0 && value <= goal
}

function parseProgress(value: unknown, legacy: boolean): Progress | undefined {
  if (!value || typeof value !== 'object') return
  const { game, soundEnabled } = value as {
    game?: ManaGame & { best?: number }
    soundEnabled?: boolean
  }
  const earned = legacy ? game?.best : game?.total
  if (
    !game ||
    typeof soundEnabled !== 'boolean' ||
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

  let total = game.mana
  for (const [i, item] of game.items.entries()) {
    if (
      !item ||
      !Number.isInteger(item.level) ||
      item.level < 0 ||
      !validAmount(item.count) ||
      item.count < item.level ||
      (item.level === 0 && item.count !== 0)
    )
      return
    if (item.level === 0) continue
    const { cost, factor } = upgrades[i]!
    if (i > 0 && !game.items[i - 1]!.level) return
    if (cost * factor ** (item.level - 1) > costLimit) return
    if (legacy) {
      // 旧版は最高所持量しか記録していない。所持マナに旧価格での購入額を戻す。
      const firstCost = i === 0 ? 5 : cost
      if (firstCost * factor ** (item.level - 1) > earned) return
      for (let level = 0; level < item.level; level++) total += firstCost * factor ** level
    }
  }
  if (!legacy) return { game, soundEnabled }
  const mana = game.mana >= costLimit ? goal : game.mana
  return {
    game: {
      mana,
      multiplier: game.multiplier,
      items: game.items,
      total: Math.min(goal, Math.max(mana, total, earned)),
    },
    soundEnabled,
  }
}

function loadProgress(): Progress {
  const fresh = { game: startGame(), soundEnabled: true }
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
  const sound = useManaSound(initial.soundEnabled)
  const cleared = game.mana >= goal
  const save = useEffectEvent(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify({ game, soundEnabled: sound.enabled }))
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
  }, [cleared, game.multiplier, sound.enabled])
  return { game, setGame, sound, cleared }
}

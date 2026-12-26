import { useEffect, useEffectEvent, useState } from 'react'
import { goal, startGame, upgrades, type ManaGame } from './mana-game'
import { useManaSound } from './useManaSound'

const key = 'leftonbo:trehot-mana:v1'
type Progress = { game: ManaGame; soundEnabled: boolean }

function validAmount(value: unknown): value is number {
  return typeof value === 'number' && value >= 0 && value <= goal
}

function validProgress(value: unknown): value is Progress {
  if (!value || typeof value !== 'object') return false
  const { game, soundEnabled } = value as Partial<Progress>
  if (
    !game ||
    typeof soundEnabled !== 'boolean' ||
    !validAmount(game.mana) ||
    !validAmount(game.best) ||
    game.mana > game.best ||
    !validAmount(game.multiplier) ||
    game.multiplier < 1 ||
    game.multiplier > 1e6 ||
    !Array.isArray(game.items) ||
    game.items.length !== upgrades.length
  )
    return false
  return game.items.every((item, i) => {
    if (
      !item ||
      !Number.isInteger(item.level) ||
      item.level < 0 ||
      !validAmount(item.count) ||
      item.count < item.level
    )
      return false
    if (item.level === 0) return item.count === 0
    const { cost, factor } = upgrades[i]!
    return (
      (i === 0 || game.items[i - 1]!.level > 0) && cost * factor ** (item.level - 1) <= game.best
    )
  })
}

function loadProgress(): Progress {
  const fresh = { game: startGame(), soundEnabled: true }
  if (typeof window === 'undefined') return fresh
  try {
    const raw = window.localStorage.getItem(key)
    if (raw === null) return fresh
    const saved: unknown = JSON.parse(raw)
    if (validProgress(saved)) return saved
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

import { useEffect, useRef, useState } from 'react'

const effects = {
  tap: [420, 710, 0.085],
  upgrade: [660, 1370, 0.17],
  prestige: [1170, 310, 0.36],
  infinity: [290, 40, 0.6],
} as const

export function useManaSound(initiallyEnabled: boolean) {
  const context = useRef<AudioContext | null>(null)
  const [enabled, setEnabled] = useState(initiallyEnabled)
  useEffect(
    () => () => {
      void context.current?.close()
      context.current = null
    },
    [],
  )

  function play(effect: keyof typeof effects, audible = enabled) {
    if (!audible || document.hidden || typeof window.AudioContext === 'undefined') return
    // 最初のタッチまでオーディオ出力を初期化しない。
    let audio = context.current
    if (!audio) {
      try {
        audio = new AudioContext()
        context.current = audio
      } catch (error) {
        console.warn('効果音を初期化できません。', error)
        setEnabled(false)
        return
      }
    }
    if (audio.state === 'suspended') {
      void audio.resume().catch((error: unknown) => {
        if (context.current !== audio) return
        console.warn('効果音を再生できません。', error)
        void audio.close()
        context.current = null
        setEnabled(false)
      })
    }
    const now = audio.currentTime
    const wave = audio.createOscillator()
    const gain = audio.createGain()
    const [from, to, duration] = effects[effect]
    wave.frequency.setValueAtTime(from, now)
    wave.frequency.exponentialRampToValueAtTime(to, now + duration)
    gain.gain.setValueAtTime(0, now)
    gain.gain.linearRampToValueAtTime(0.012, now + 0.008)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration)
    wave.connect(gain).connect(audio.destination)
    wave.start(now)
    wave.stop(now + duration)
  }

  function toggle() {
    setEnabled(!enabled)
    if (enabled) {
      void context.current?.close()
      context.current = null
    } else {
      play('tap', true)
    }
  }
  return { enabled, play, toggle }
}

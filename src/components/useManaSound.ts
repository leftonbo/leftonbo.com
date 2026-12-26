import { useEffect, useRef, useState } from 'react'

const effects = {
  tap: [420, 710, 0.085],
  upgrade: [660, 1370, 0.17],
  prestige: [1170, 310, 0.36],
  infinity: [290, 40, 0.6],
} as const

export function useManaSound() {
  const context = useRef<AudioContext | null>(null)
  const [enabled, setEnabled] = useState(false)
  useEffect(
    () => () => {
      void context.current?.close()
      context.current = null
    },
    [],
  )

  function play(effect: keyof typeof effects) {
    const audio = context.current
    if (!audio || document.hidden) return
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
    if (context.current) {
      void context.current.close()
      context.current = null
      setEnabled(false)
      return
    }
    const audio = new AudioContext()
    context.current = audio
    setEnabled(true)
    void audio.resume().catch((error: unknown) => {
      if (context.current !== audio) return
      console.warn('効果音を再生できません。', error)
      void audio.close()
      context.current = null
      setEnabled(false)
    })
    play('tap')
  }
  return { enabled, play, toggle }
}

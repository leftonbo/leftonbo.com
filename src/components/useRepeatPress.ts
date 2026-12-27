import {
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  type MouseEvent,
  type PointerEvent,
} from 'react'

/** 単押しは標準のクリックに任せ、押したままの間だけ連続入力を追加する。 */
export function useRepeatPress(press: () => void, interval: number) {
  const [held, setHeld] = useState(false)
  const repeated = useRef(false)
  const repeat = useEffectEvent(press)
  const release = () => setHeld(false)

  useEffect(() => {
    if (!held) return
    let timer: number
    const delay = window.setTimeout(() => {
      repeated.current = true
      repeat()
      timer = window.setInterval(repeat, interval)
    }, 350)
    window.addEventListener('blur', release)
    document.addEventListener('visibilitychange', release)
    return () => {
      window.clearTimeout(delay)
      window.clearInterval(timer)
      window.removeEventListener('blur', release)
      document.removeEventListener('visibilitychange', release)
    }
  }, [held, interval])

  return {
    'data-held': held,
    onClick(event: MouseEvent<HTMLButtonElement>) {
      // 長押しを離した直後のクリックで余分に1回購入しない。キーボード操作はそのまま通す。
      if (!repeated.current || event.detail === 0) press()
    },
    onPointerDown(event: PointerEvent<HTMLButtonElement>) {
      if (event.button !== 0 || !event.isPrimary) return
      repeated.current = false
      event.currentTarget.setPointerCapture?.(event.pointerId)
      setHeld(true)
    },
    onPointerUp: release,
    onPointerCancel: release,
    onLostPointerCapture: release,
    onBlur: release,
  }
}

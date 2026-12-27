import { useEffect, useRef, useState, type ReactNode, type PointerEvent } from 'react'
import { useRepeatPress } from './useRepeatPress'
import { shotInterval } from './mana-game'
import type { TrehotScene } from './trehot-scene'

const art = '/images/trehot.svg'
export type TrehotPose = 'look' | 'touch' | 'sparkle' | 'prestige' | 'dizzy'

type TrehotProps = {
  pose: TrehotPose
  tapId: number
  hint: string
  onTap: () => void
  children?: ReactNode
}

export function Trehot({ pose, tapId, hint, onTap, children }: TrehotProps) {
  const [look, setLook] = useState({ x: 0, y: 0 })
  const press = useRepeatPress(onTap, shotInterval)
  const canvas = useRef<HTMLCanvasElement>(null)
  // undefined は読み込み中、null は3Dを表示できずイラストに切り替えた状態。
  const [scene, setScene] = useState<TrehotScene | null>()

  useEffect(() => {
    const element = canvas.current
    if (!element) return
    let active = true
    let model: TrehotScene | undefined
    async function start(target: HTMLCanvasElement) {
      if (!window.WebGL2RenderingContext) {
        setScene(null)
        return
      }
      const { createTrehotScene } = await import('./trehot-scene')
      if (!active) return
      model = await createTrehotScene(target)
      if (active) setScene(model)
      else model.dispose()
    }
    function fallback() {
      active = false
      model?.dispose()
      model = undefined
      setScene(null)
    }
    element.addEventListener('webglcontextlost', fallback)
    void start(element).catch((error: unknown) => {
      if (!active) return
      console.warn('トレホットをイラストで表示します。', error)
      fallback()
    })
    return () => {
      active = false
      element.removeEventListener('webglcontextlost', fallback)
      model?.dispose()
    }
  }, [])

  useEffect(() => {
    scene?.update(pose, look.x, look.y, tapId)
  }, [scene, pose, look, tapId])

  function followPointer(event: PointerEvent<HTMLButtonElement>) {
    if (
      event.pointerType === 'touch' ||
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      return
    }
    const bounds = event.currentTarget.getBoundingClientRect()
    if (!bounds.width || !bounds.height) return
    setLook({
      x: Math.round(((event.clientX - bounds.left) / bounds.width - 0.5) * 40),
      y: Math.round(((event.clientY - bounds.top) / bounds.height - 0.5) * 24),
    })
  }

  return (
    <div
      className="trehot-stage"
      data-pose={pose}
      style={scene === undefined ? { visibility: 'hidden' } : undefined}
    >
      <button
        className="trehot"
        type="button"
        onPointerMove={followPointer}
        onPointerLeave={() => setLook({ x: 0, y: 0 })}
        {...press}
        disabled={pose === 'dizzy'}
      >
        <svg
          viewBox="-410 -412 820 760"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <ellipse cx="0" cy="307" rx="126" ry="14" fill="currentColor" opacity=".12" />
          {scene === null && (
            <g
              key={tapId}
              className="trehot__pose"
              data-pose={pose}
              data-side={tapId % 2 ? 'left' : 'right'}
            >
              <use href={art + '#wing'} transform="translate(-139 55) rotate(189) scale(.94)" />
              <use href={art + '#wing'} transform="translate(-157 132) rotate(170) scale(.78)" />
              <use href={art + '#wing'} transform="translate(139 55) rotate(-9) scale(.94)" />
              <use href={art + '#wing'} transform="translate(157 132) rotate(10) scale(.78)" />
              <use href={art + '#cloak'} />
              <use href={art + '#body'} />
              <use href={art + '#diamond'} y="139" />
              <g className="trehot__head">
                <use href={art + '#hood'} />
                <use href={art + '#ear-left'} />
                <use href={art + '#ear-right'} />
                <use href={art + '#face'} />
                <g transform={pose === 'look' ? `translate(${look.x} ${look.y})` : undefined}>
                  {pose === 'look' && <use href={art + '#eyes'} />}
                  {pose === 'touch' && (
                    <path
                      d="M-74 -93L-28 -63L-74 -33M74 -93L28 -63L74 -33"
                      stroke="#2c1d29"
                      strokeWidth="11"
                    />
                  )}
                  {pose === 'dizzy' &&
                    [-49, 49].map((x) => (
                      <path
                        key={x}
                        transform={`translate(${x} -63)`}
                        d="M0 0c0 -14 18 -8 14 5c-7 23 -41 8 -34 -17c10 -35 66 -19 51 24C23 34 -16 46 -34 15"
                        stroke="#2c1d29"
                        strokeWidth="8"
                      />
                    ))}
                  {pose === 'sparkle' && <use href={art + '#star-eyes'} />}
                  {pose === 'prestige' ? (
                    <>
                      <path
                        d="M-78 -53Q-49 -115 -20 -53M20 -53Q49 -115 78 -53"
                        stroke="#2c1d29"
                        strokeWidth="11"
                      />
                      <use href={art + '#mouth-open'} transform="translate(0 -16) scale(.53)" />
                    </>
                  ) : (
                    <use href={art + '#mouth'} y="-12" />
                  )}
                </g>
              </g>
              <use href={art + '#button'} y="47" />
              {[-1, 1].map((side) => (
                <g key={side} transform={`scale(${side} 1)`}>
                  <use className="trehot__hand" href={art + '#hand'} />
                  <use href={art + '#hand'} transform="translate(-165 174) rotate(-7) scale(.78)" />
                </g>
              ))}
            </g>
          )}
        </svg>
        <canvas className="trehot__model" ref={canvas} hidden={!scene} aria-hidden="true" />
        <span className="trehot__hint">{hint}</span>
      </button>
      {children}
      {pose === 'dizzy' && <span className="visually-hidden">トレホットが目を回して倒れた</span>}
    </div>
  )
}

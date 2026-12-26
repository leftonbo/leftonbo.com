import { useEffect, useRef, useState, type PointerEvent } from 'react'
import type { TrehotScene } from './trehot-scene'

const poses = {
  look: { next: 'wave', description: 'こちらを見ている' },
  wave: { next: 'bow', description: '両手を上げて笑っている' },
  bow: { next: 'sparkle', description: '目を閉じておじぎしている' },
  sparkle: { next: 'look', description: '目を星の形に輝かせている' },
} as const
const art = '/images/trehot.svg'
export type TrehotPose = keyof typeof poses

export function Trehot() {
  const [pose, setPose] = useState<TrehotPose>('look')
  const [look, setLook] = useState({ x: 0, y: 0 })
  const canvas = useRef<HTMLCanvasElement>(null)
  const [scene, setScene] = useState<TrehotScene>()

  useEffect(() => {
    const element = canvas.current
    if (!element || !window.WebGL2RenderingContext) return
    let active = true
    let model: TrehotScene | undefined
    async function start(target: HTMLCanvasElement) {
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
      setScene(undefined)
    }
    element.addEventListener('webglcontextlost', fallback)
    void start(element).catch((error: unknown) => {
      if (active) console.warn('トレホットをイラストで表示します。', error)
    })
    return () => {
      active = false
      element.removeEventListener('webglcontextlost', fallback)
      model?.dispose()
    }
  }, [])

  useEffect(() => {
    scene?.update(pose, look.x, look.y)
  }, [scene, pose, look])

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
    <>
      <button
        className="trehot"
        type="button"
        onPointerMove={followPointer}
        onPointerLeave={() => setLook({ x: 0, y: 0 })}
        onClick={() => setPose((current) => poses[current].next)}
      >
        <svg
          viewBox="-410 -412 820 760"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <ellipse cx="0" cy="307" rx="126" ry="14" fill="currentColor" opacity=".12" />
          <g className="trehot__trail">
            <path
              d="M-392 99 C-260 309 436 -154 354 -204 C284 -246 258 -44 386 -99"
              stroke="currentColor"
              strokeWidth="4"
              strokeDasharray="11 16"
            />
            <use href={art + '#diamond'} transform="translate(-316 -79) rotate(-16) scale(.74)" />
            <use href={art + '#diamond'} transform="translate(220 -247) rotate(15) scale(.95)" />
            <use href={art + '#diamond'} transform="translate(307 173) rotate(12) scale(.49)" />
          </g>
          <g className="trehot__pose" data-pose={pose} visibility={scene ? 'hidden' : 'visible'}>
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
                {pose === 'wave' && (
                  <use href={art + '#eyes-closed'} transform="translate(0 -132) scale(1 -1)" />
                )}
                {pose === 'bow' && <use href={art + '#eyes-closed'} />}
                {pose === 'sparkle' && <use href={art + '#star-eyes'} />}
                {pose === 'bow' ? (
                  <use href={art + '#mouth'} y="-12" />
                ) : (
                  <use href={art + '#mouth-open'} transform="translate(0 -14) scale(.72 .5)" />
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
        </svg>
        <canvas className="trehot__model" ref={canvas} hidden={!scene} aria-hidden="true" />
        <span className="trehot__hint">トレホットにタッチ</span>
      </button>
      <span className="visually-hidden" role="status">
        トレホットが{poses[pose].description}
      </span>
    </>
  )
}

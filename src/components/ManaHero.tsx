import { useEffect, useEffectEvent, useRef, useState, type ReactNode } from 'react'
import type { Work } from '../content/types'
import { Trehot, type TrehotPose } from './Trehot'
import { ManaIcon } from './ManaIcon'
import {
  buyAll,
  formatAmount,
  goal,
  nextMultiplier,
  prestige,
  price,
  production,
  startGame,
  tap,
  tick,
  upgrade,
  upgrades,
  tapGain,
} from './mana-game'
import { useManaSound } from './useManaSound'
import { useRepeatPress } from './useRepeatPress'
import '../styles/pages/mana.css'

type Props = { works: readonly Work[]; children: ReactNode }

export function ManaHero({ works, children }: Props) {
  const [game, setGame] = useState(() => startGame())
  const [active, setActive] = useState(false)
  const [drop, setDrop] = useState({ id: 0, amount: 0 })
  const [face, setFace] = useState<TrehotPose>('look')
  const timeout = useRef<number>(undefined)
  const hero = useRef<HTMLElement>(null)
  const sound = useManaSound()
  const cleared = game.mana >= goal
  const producing = active && !cleared && game.items[0]!.level > 0
  const playFinale = useEffectEvent(() => sound.play('infinity'))

  useEffect(() => {
    if (cleared) playFinale()
  }, [cleared])

  useEffect(() => {
    if (!producing) return
    let last = performance.now()
    const timer = window.setInterval(() => {
      const now = performance.now()
      const dt = Math.min(0.5, (now - last) / 1000)
      last = now
      if (!document.hidden) setGame((current) => tick(current, dt))
    }, 100)
    return () => window.clearInterval(timer)
  }, [producing])

  useEffect(() => () => window.clearTimeout(timeout.current), [])

  function reactTo(action: 'tap' | 'upgrade' | 'prestige') {
    sound.play(action)
    window.clearTimeout(timeout.current)
    setFace(action === 'tap' ? 'touch' : 'sparkle')
    timeout.current = window.setTimeout(() => setFace('look'), action === 'tap' ? 320 : 680)
  }

  function touch() {
    if (cleared && active) return
    setActive(true)
    if (cleared) return
    setDrop((previous) => ({ id: previous.id + 1, amount: tapGain(game) }))
    setGame(tap)
    reactTo('tap')
  }

  function returnToTrehot() {
    window.clearTimeout(timeout.current)
    setFace('look')
    hero.current?.querySelector<HTMLButtonElement>('button.trehot')?.focus({ preventScroll: true })
  }

  function close() {
    setActive(false)
    window.requestAnimationFrame(returnToTrehot)
  }

  function buy(index?: number) {
    const next = index === undefined ? buyAll(game) : upgrade(game, index)
    if (next !== game) {
      setGame(next)
      reactTo('upgrade')
    }
  }

  const pose = active && cleared ? 'dizzy' : face
  const hint = !active ? 'トレホットにタッチ' : cleared ? 'ぐるぐる……' : 'タッチ・長押しでためる'
  const completeSet = game.items.every((item) => item.level > 0)
  const multiplier = nextMultiplier(game)
  return (
    <section className="hero" ref={hero}>
      <div className="container hero__foreground">
        <div className={active ? 'visually-hidden' : undefined} inert={active}>
          {children}
        </div>
        <Trehot pose={pose} hint={hint} onTap={touch}>
          {pose === 'touch' && (
            <span key={drop.id} aria-hidden="true" className="mana-drop">
              <ManaIcon />+{formatAmount(drop.amount)}
            </span>
          )}
        </Trehot>
        {active && (
          <div className="mana" role="group" aria-label="トレホットのマナ集め">
            <div className="mana__bar">
              <button type="button" onClick={close}>
                ← 自己紹介に戻る
              </button>
              {typeof window.AudioContext !== 'undefined' && (
                <button
                  type="button"
                  onClick={sound.toggle}
                  aria-pressed={sound.enabled}
                  aria-label="効果音"
                >
                  <svg
                    width="21"
                    height="21"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    aria-hidden="true"
                  >
                    <path d="M3 9H7L12 4V20L7 15H3Z" fill="currentColor" />
                    <path
                      d={
                        sound.enabled
                          ? 'M16 8Q20 12 16 16M19 5Q25 12 19 19'
                          : 'M16 9L22 15M22 9L16 15'
                      }
                    />
                  </svg>
                  {sound.enabled ? '音あり' : '消音'}
                </button>
              )}
            </div>
            <div className="mana__total">
              <ManaIcon />
              <strong aria-label={'マナ ' + formatAmount(game.mana)}>
                {cleared ? 'Infinity' : formatAmount(game.mana)}
              </strong>
              {producing && <span>+{formatAmount(production(game, 0))} / 秒</span>}
              {game.multiplier > 1 && <b>×{game.multiplier}</b>}
            </div>
            {cleared ? (
              <p role="status" className="mana__finish">
                トレホットが目を回しちゃった！
              </p>
            ) : (
              <p className="mana__guide">
                {completeSet ? (
                  <>
                    目標は <ManaIcon /> 1e308 で Infinity！
                  </>
                ) : game.items[0]!.level ? (
                  '下の仲間が、ひとつ上の仲間を増やします。'
                ) : (
                  <>
                    まずは <ManaIcon /> を集めて妖精を呼ぼう。
                  </>
                )}
              </p>
            )}
            <ol className="mana__items">
              {upgrades.map(({ name, slug }, i) => {
                if (i > 0 && !game.items[i - 1]!.level) return null
                const item = game.items[i]!
                const work = works.find((work) => work.slug === slug)
                if (!work) throw new Error('関連作品が見つかりません: ' + slug)
                const cost = price(game, i)
                return (
                  <li key={slug}>
                    <ManaIcon name={slug} />
                    <div className="mana__name">
                      <strong>{name}</strong>
                      {item.level > 0 ? (
                        <a
                          href={'/works/' + slug + '/'}
                          target="_blank"
                          rel="noopener noreferrer"
                          title={work.title + 'を別のタブで開く'}
                        >
                          {work.title}
                          <span className="visually-hidden">（別タブ）</span> ↗
                        </a>
                      ) : (
                        <small>
                          {i === 0 ? '自動でためる' : upgrades[i - 1]!.name + 'を増やす'}
                        </small>
                      )}
                    </div>
                    {item.level > 0 && (
                      <div className="mana__quantity">
                        <b>Lv.{item.level}</b>
                        <span>×{formatAmount(item.count)}</span>
                      </div>
                    )}
                    {!cleared && (
                      <button
                        type="button"
                        className="mana__buy"
                        disabled={game.mana < cost}
                        aria-label={
                          name +
                          'を' +
                          (item.level ? '強化' : '呼ぶ') +
                          '、マナ' +
                          formatAmount(cost)
                        }
                        onClick={() => buy(i)}
                      >
                        <ManaIcon />
                        {formatAmount(cost)}
                        <span aria-hidden="true">＋</span>
                      </button>
                    )}
                  </li>
                )
              })}
            </ol>
            {cleared ? (
              <button
                type="button"
                className="mana__action"
                onClick={() => {
                  setGame(startGame())
                  window.requestAnimationFrame(returnToTrehot)
                }}
              >
                もう一度遊ぶ
              </button>
            ) : (
              completeSet && (
                <div className="mana__controls">
                  <MaxButton onBuy={() => buy()} />
                  {multiplier > game.multiplier && (
                    <button
                      type="button"
                      className="mana__action mana__prestige"
                      onClick={() => {
                        setGame(prestige)
                        hero.current?.querySelector<HTMLButtonElement>('button.trehot')?.focus()
                        reactTo('prestige')
                      }}
                    >
                      プレステージ<small>×{multiplier} で最初から</small>
                    </button>
                  )}
                </div>
              )
            )}
          </div>
        )}
      </div>
    </section>
  )
}

function MaxButton({ onBuy }: { onBuy: () => void }) {
  const press = useRepeatPress(onBuy, 310)
  return (
    <button type="button" className="mana__action" {...press}>
      まとめて強化<small>長押しで連続</small>
    </button>
  )
}

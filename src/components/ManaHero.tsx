import { useEffect, useEffectEvent, useRef, useState, type ReactNode } from 'react'
import type { Work } from '../content/types'
import { Trehot, type TrehotPose } from './Trehot'
import { ManaIcon } from './ManaIcon'
import {
  buyAll,
  canPrestige,
  costLimit,
  formatAmount,
  formatMultiplier,
  formatRate,
  nextMultiplier,
  prestige,
  price,
  production,
  shotInterval,
  startGame,
  tap,
  tick,
  upgrade,
  upgrades,
  tapGain,
} from './mana-game'
import { useManaProgress } from './useManaProgress'
import { useRepeatPress } from './useRepeatPress'
import '../styles/pages/mana.css'

type Props = { works: readonly Work[]; children: ReactNode }

export function ManaHero({ works, children }: Props) {
  const [active, setActive] = useState(false)
  const [drop, setDrop] = useState({ id: 0, amount: 0 })
  const [face, setFace] = useState<TrehotPose>('look')
  const timeout = useRef<number>(undefined)
  const hero = useRef<HTMLElement>(null)
  const { game, setGame, sound, cleared } = useManaProgress(active)
  const hasFairy = game.items[0]!.level > 0
  const producing = active && !cleared && hasFairy
  const playFinale = useEffectEvent(() => {
    if (active) sound.play('infinity')
  })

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
  }, [producing, setGame])

  useEffect(() => () => window.clearTimeout(timeout.current), [])

  function reactTo(action: 'tap' | 'upgrade' | 'prestige') {
    sound.play(action)
    window.clearTimeout(timeout.current)
    setFace(action === 'tap' ? 'touch' : action === 'upgrade' ? 'sparkle' : 'prestige')
    const duration = { tap: 320, upgrade: 680, prestige: 1250 }[action]
    timeout.current = window.setTimeout(() => setFace('look'), duration)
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
  const prestigeReady = canPrestige(game)
  return (
    <section className="hero" ref={hero}>
      <div className="container hero__foreground">
        <div className={active ? 'visually-hidden' : undefined} inert={active}>
          {children}
        </div>
        <Trehot pose={pose} tapId={drop.id} hint={hint} onTap={touch}>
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
              {producing && <span>+{formatRate(production(game, 0))} / 秒</span>}
              {game.multiplier > 1 && (
                <b>
                  全アイテム倍率 <span>{formatMultiplier(game.multiplier)}</span>
                </b>
              )}
            </div>
            {cleared ? (
              <p role="status" className="mana__finish">
                トレホットが目を回しちゃった！
              </p>
            ) : (
              <p className="mana__guide" role="status">
                {game.multiplier > 1 ? (
                  'Infinity を目指せ！'
                ) : prestigeReady ? (
                  'プレステージすると全ての生産力が上がる'
                ) : game.items[2]!.level > 0 ? (
                  <>
                    さらに <ManaIcon />
                    <span className="visually-hidden">マナ</span> を貯めるとプレステージ可能
                  </>
                ) : hasFairy ? (
                  '新しいアイテムは前のアイテムを増やす'
                ) : (
                  <>
                    <ManaIcon />
                    <span className="visually-hidden">マナ</span> を集めて妖精を呼ぼう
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
                const product = upgrades[i - 1]
                const rate = formatRate(cleared ? 0 : production(game, i))
                const productName = product?.name ?? 'マナ'
                return (
                  <li key={slug}>
                    <div className="mana__item-icon">
                      <ManaIcon name={slug} />
                      {item.level > 0 && <b>Lv.{item.level}</b>}
                    </div>
                    <div className="mana__details">
                      <div className="mana__name">
                        <strong>{name}</strong>
                        {item.level > 0 && (
                          <span className="mana__quantity">×{formatAmount(item.count)}</span>
                        )}
                      </div>
                      {item.level > 0 ? (
                        <>
                          <a
                            href={'/works/' + slug + '/'}
                            target="_blank"
                            rel="noopener noreferrer"
                            title={work.title + 'を別のタブで開く'}
                          >
                            {work.title}
                            <span className="visually-hidden">（別タブ）</span> ↗
                          </a>
                          <span
                            className="mana__rate"
                            title={productName + 'を毎秒' + rate + '生産'}
                          >
                            <ManaIcon name={product?.slug} />
                            <span className="visually-hidden">{productName}</span> +{rate} / 秒
                          </span>
                        </>
                      ) : (
                        <small>{i === 0 ? '自動でためる' : productName + 'を増やす'}</small>
                      )}
                    </div>
                    {!cleared && (
                      <BuyButton
                        name={name}
                        cost={cost}
                        affordable={game.mana >= cost}
                        onBuy={() => buy(i)}
                      />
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
              (completeSet || prestigeReady) && (
                <div className="mana__controls">
                  {completeSet && <MaxButton onBuy={() => buy()} />}
                  {prestigeReady && (
                    <button
                      type="button"
                      className="mana__action mana__prestige"
                      onClick={() => {
                        setGame(prestige)
                        hero.current?.querySelector<HTMLButtonElement>('button.trehot')?.focus()
                        reactTo('prestige')
                      }}
                    >
                      プレステージ
                      <small>
                        リセットして
                        <span>全アイテム倍率 {formatMultiplier(nextMultiplier(game))}</span>
                      </small>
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

type BuyButtonProps = {
  name: string
  cost: number
  affordable: boolean
  onBuy: () => void
}

function BuyButton({ name, cost, affordable, onBuy }: BuyButtonProps) {
  const press = useRepeatPress(onBuy, shotInterval)
  const maxed = cost > costLimit
  const amount = formatAmount(cost)
  const hint = affordable ? '長押しで連続購入' : '長押しでマナが貯まり次第購入'
  return (
    <button
      type="button"
      className="mana__buy"
      disabled={maxed}
      data-affordable={affordable}
      aria-label={maxed ? name + 'は上限です' : name + 'を購入、マナ' + amount + '、' + hint}
      title={maxed ? undefined : hint}
      {...press}
    >
      {maxed ? (
        'MAX'
      ) : (
        <>
          購入
          <small>
            <ManaIcon />
            {amount}
          </small>
        </>
      )}
    </button>
  )
}

function MaxButton({ onBuy }: { onBuy: () => void }) {
  const press = useRepeatPress(onBuy, shotInterval)
  return (
    <button type="button" className="mana__action" {...press}>
      まとめて強化<small>長押しで連続</small>
    </button>
  )
}

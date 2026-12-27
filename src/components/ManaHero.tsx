import { useEffect, useEffectEvent, useRef, useState, type ReactNode } from 'react'
import type { Work } from '../content/types'
import { Trehot, type TrehotPose } from './Trehot'
import { ManaIcon } from './ManaIcon'
import {
  buyAll,
  costLimit,
  formatAmount,
  formatMultiplier,
  formatRate,
  manaUntilPrestige,
  prestige,
  prestigeLabel,
  price,
  purchaseQuote,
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
  const { game, setGame, sound, cleared, mode, setMode } = useManaProgress(active)
  const hasFairy = game.items[0]!.level > 0
  const producing = active && game.items.some((item) => item.level > 0)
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
    const next = index === undefined ? buyAll(game) : upgrade(game, index, mode)
    if (next !== game) {
      setGame(next)
      reactTo('upgrade')
    }
  }

  const pose = active && cleared ? 'dizzy' : face
  const hint = !active ? 'トレホットにタッチ' : cleared ? 'ぐるぐる……' : 'タッチ・長押しでためる'
  const completeSet = game.unlocked === upgrades.length
  const remaining = manaUntilPrestige(game)
  const prestigeReady = remaining === 0
  // 周回後は必ず倍率が上がるので、保存済みの倍率から解禁履歴を復元できる。
  const showPrestige = prestigeReady || game.multiplier > 1 || cleared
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
              {game.multiplier > 1 && (
                <b>
                  全アイテム倍率 <span>{formatMultiplier(game.multiplier)}</span>
                </b>
              )}
            </div>
            <div className="mana__toolbar">
              {cleared ? (
                <div className="mana__finish">
                  <span role="status">トレホットが目を回しちゃった！</span>
                  <button
                    type="button"
                    className="mana__replay"
                    onClick={() => {
                      setGame(startGame())
                      window.requestAnimationFrame(returnToTrehot)
                    }}
                  >
                    もう一度遊ぶ
                  </button>
                </div>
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
              <div className="mana__mode" role="group" aria-label="アイテムの購入数">
                <button type="button" aria-pressed={mode === 'one'} onClick={() => setMode('one')}>
                  x1
                </button>
                <button
                  type="button"
                  aria-pressed={mode === 'max'}
                  onClick={() => setMode('max')}
                  title="このアイテムを買えるだけ購入"
                >
                  MAX
                </button>
              </div>
            </div>
            <ol className="mana__items">
              {upgrades.map(({ name, slug }, i) => {
                if (i > game.unlocked) return null
                const item = game.items[i]!
                const discovered = i < game.unlocked
                const work = works.find((work) => work.slug === slug)
                if (!work) throw new Error('関連作品が見つかりません: ' + slug)
                const { cost, quantity } = purchaseQuote(game, i, mode)
                const product = upgrades[i - 1]
                const rate = formatRate(production(game, i))
                const productName = product?.name ?? 'マナ'
                return (
                  <li key={slug}>
                    <div className="mana__item-icon">
                      <ManaIcon name={slug} />
                      {discovered && <b>Lv.{item.level}</b>}
                    </div>
                    <div className="mana__details">
                      <div className="mana__name">
                        <strong>{name}</strong>
                        {discovered && (
                          <span className="mana__quantity">×{formatAmount(item.count)}</span>
                        )}
                      </div>
                      {discovered ? (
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
                    <BuyButton name={name} cost={cost} quantity={quantity} onBuy={() => buy(i)} />
                  </li>
                )
              })}
            </ol>
            {(completeSet || showPrestige) && (
              <div className="mana__controls">
                {completeSet && (
                  <MaxButton
                    onBuy={() => buy()}
                    maxed={game.items.every((_, i) => price(game, i) > costLimit)}
                  />
                )}
                {showPrestige && (
                  <button
                    type="button"
                    className="mana__action mana__prestige"
                    disabled={!prestigeReady}
                    title={
                      prestigeReady
                        ? '所持マナとアイテムをリセットして全アイテム倍率を上げる'
                        : undefined
                    }
                    onClick={() => {
                      setGame(prestige)
                      hero.current?.querySelector<HTMLButtonElement>('button.trehot')?.focus()
                      reactTo('prestige')
                    }}
                  >
                    プレステージ
                    <small>
                      {prestigeReady ? (
                        <>
                          全アイテム倍率 <span>{prestigeLabel(game)}</span>
                        </>
                      ) : cleared ? (
                        'Infinity 到達'
                      ) : remaining === null ? (
                        '倍率上限'
                      ) : (
                        <>
                          あと <ManaIcon />
                          {formatAmount(remaining)}
                          <span className="visually-hidden">マナ</span>
                        </>
                      )}
                    </small>
                  </button>
                )}
              </div>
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
  quantity: number
  onBuy: () => void
}

function BuyButton({ name, cost, quantity, onBuy }: BuyButtonProps) {
  const press = useRepeatPress(onBuy, shotInterval)
  const affordable = quantity > 0
  const maxed = !affordable && cost > costLimit
  const label = quantity > 1 ? '購入 ×' + quantity : '購入'
  const amount = formatAmount(cost)
  const hint = affordable ? '長押しで連続購入' : '長押しでマナが貯まり次第購入'
  return (
    <button
      type="button"
      className="mana__buy"
      disabled={maxed}
      data-affordable={affordable}
      aria-label={
        maxed ? name + 'は上限です' : name + 'を' + label + '、マナ' + amount + '、' + hint
      }
      title={maxed ? undefined : hint}
      {...press}
    >
      {maxed ? (
        'MAX'
      ) : (
        <>
          {label}
          <small>
            <ManaIcon />
            {amount}
          </small>
        </>
      )}
    </button>
  )
}

function MaxButton({ onBuy, maxed }: { onBuy: () => void; maxed: boolean }) {
  const press = useRepeatPress(onBuy, shotInterval)
  return (
    <button type="button" className="mana__action" disabled={maxed} {...press}>
      まとめて強化<small>{maxed ? 'すべてMAX' : '長押しで連続'}</small>
    </button>
  )
}

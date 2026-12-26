import { useEffect, useEffectEvent, useReducer, useRef, useState } from 'react'
import { wispItems, type HomeContent, type Work } from '../content/types'
import { UiIcon } from './UiIcon'
import { WispStage } from './WispStage'
import {
  cost,
  heatPower,
  initialGame,
  loadGame,
  maxLevel,
  play,
  production,
  saveGame,
  upgrades,
  type Game,
} from './wisp-game'

interface WispGameProps {
  introductions: HomeContent['wispWorks']
  works: readonly Work[]
}

function Fire() {
  return <img className="wisp-fire" alt="炎" src="/images/wisp/fire.webp" width="24" height="24" />
}

interface HeaterProps {
  game: Game
  unlocked: number
  onHeat: () => void
}

function Heater({ game, unlocked, onHeat }: HeaterProps) {
  const heat = useEffectEvent(onHeat)
  const rate = production(game)
  const [heating, setHeating] = useState(false)
  const [pulse, setPulse] = useState(0)

  useEffect(() => {
    if (!pulse) return
    const timer = window.setTimeout(() => setPulse(0), 350)
    return () => clearTimeout(timer)
  }, [pulse])

  useEffect(() => {
    if (!heating) return
    const timer = window.setInterval(heat, 150)
    const release = () => setHeating(false)
    window.addEventListener('blur', release)
    document.addEventListener('visibilitychange', release)
    return () => {
      clearInterval(timer)
      window.removeEventListener('blur', release)
      document.removeEventListener('visibilitychange', release)
    }
  }, [heating])

  return (
    <div className="heater">
      <div className="heater-score">
        <span>
          <Fire /> {game.fire.toLocaleString('ja-JP')}
        </span>
        <span>毎秒 +{rate}</span>
      </div>
      <button
        type="button"
        className="heater-target"
        aria-label="ヒートガンでウィスプを温める"
        aria-describedby="heater-guide"
        data-heating={heating || pulse > 0}
        data-warmth={unlocked}
        onKeyDown={(event) => {
          if (event.key === ' ') setHeating(true)
        }}
        onKeyUp={(event) => {
          if (event.key === ' ') setHeating(false)
        }}
        onBlur={() => setHeating(false)}
        onPointerDown={(event) => {
          if (!event.isPrimary || event.button !== 0) return
          event.currentTarget.setPointerCapture?.(event.pointerId)
          setHeating(true)
        }}
        onPointerUp={() => setHeating(false)}
        onPointerCancel={() => setHeating(false)}
        onLostPointerCapture={() => setHeating(false)}
        onClick={() => {
          onHeat()
          setPulse((value) => value + 1)
        }}
      >
        <WispStage />
        {(heating || pulse > 0) && (
          <span className="heater-gain" key={pulse} aria-hidden="true">
            +{heatPower(game)} <Fire />
          </span>
        )}
        <span className="heater-trigger">
          温める +{heatPower(game)} <Fire />
        </span>
      </button>
      <p id="heater-guide">
        ウィスプを長押しして炎を集めよう。
        <br />
        アイテムをLv.1にすると作品が出てくるよ。
      </p>
    </div>
  )
}

export function WispGame({ introductions, works }: WispGameProps) {
  const [game, dispatch] = useReducer(play, initialGame)
  const { preview } = game
  const [message, setMessage] = useState('')
  const focusPrize = useRef<string | null>(null)
  const unlocked = wispItems.filter((id) => game.levels[id] > 0).length
  const complete = unlocked === wispItems.length
  const rate = production(game)
  const remember = useEffectEvent(() => saveGame(game))

  useEffect(() => {
    // 静的HTMLと初回表示を揃え、記事から戻ったときに同じタブの進行を復元する。
    const saved = loadGame()
    if (saved) dispatch(saved)
    const onHide = () => remember()
    window.addEventListener('pagehide', onHide)
    return () => window.removeEventListener('pagehide', onHide)
  }, [])

  useEffect(() => {
    if (!rate || preview || complete) return
    const timer = window.setInterval(() => {
      if (!document.hidden) dispatch('tick')
    }, 1000)
    return () => clearInterval(timer)
  }, [rate, preview, complete])

  return (
    <>
      <div className="wisp-title">
        <h2 className="section-title" id="activity-title">
          つくっているもの
        </h2>
        {complete ? (
          <button
            type="button"
            onClick={() => {
              dispatch('reset')
              setMessage('はじめから遊べます')
            }}
          >
            もう一度遊ぶ
          </button>
        ) : (
          <button type="button" aria-pressed={preview} onClick={() => dispatch('preview')}>
            {preview ? 'ゲームに戻る' : '遊ばずに4作品を見る'}
          </button>
        )}
      </div>
      <div className="wisp-game" data-preview={preview}>
        {complete ? (
          <div className="heater heater-finish">
            <div className="heater-target" data-warmth="4">
              <WispStage />
            </div>
            <p>
              この遊びのもとになったのは、
              <br />
              Vket 2026 Summerで作った展示です。
            </p>
            <a href="/works/vket-2026-summer/" className="text-link-arrow">
              夏のブースを見に行く <UiIcon name="arrow-right" width="16" height="16" />
            </a>
          </div>
        ) : (
          !preview && <Heater game={game} unlocked={unlocked} onHeat={() => dispatch('heat')} />
        )}
        <div className="wisp-shop">
          <div className="wisp-count">
            <strong>{complete ? '全部見つけた！' : '見つけた作品'}</strong>
            <span>
              {unlocked} / {wispItems.length}
            </span>
          </div>
          <ul>
            {wispItems.map((id) => {
              const { name, production: gain } = upgrades[id]
              const { slug, hint } = introductions[id]
              const work = works.find((entry) => entry.slug === slug)
              if (!work) throw new Error(`作品が見つかりません: ${slug}`)
              const level = game.levels[id]
              const price = cost(id, level)
              const max = level >= maxLevel
              const show = level > 0 || preview
              return (
                <li key={id} className="wisp-item" data-found={show}>
                  <div className="wisp-prize">
                    <img
                      className="wisp-icon"
                      alt=""
                      src={`/images/wisp/${id}.webp`}
                      width="56"
                      height="56"
                    />
                    <div>
                      <span className="wisp-name">
                        {name} {!preview && <span>Lv.{level}</span>}
                        {!preview && !complete && level > 0 && <span>毎秒 +{level * gain}</span>}
                      </span>
                      {show ? (
                        <a
                          href={`/works/${slug}/`}
                          className="wisp-link"
                          ref={(link) => {
                            if (link && focusPrize.current === id) {
                              focusPrize.current = null
                              link.focus({ preventScroll: true })
                            }
                          }}
                        >
                          {work.heroMedia && (
                            <img
                              src={work.heroMedia.url}
                              alt=""
                              width="96"
                              height="60"
                              loading="lazy"
                            />
                          )}
                          <strong>
                            {work.title} <UiIcon name="arrow-right" width="15" height="15" />
                          </strong>
                          <span>{hint}</span>
                        </a>
                      ) : (
                        <span className="wisp-bonus">
                          毎秒 +{gain} <Fire />
                        </span>
                      )}
                    </div>
                  </div>
                  {!complete && !preview && (
                    <button
                      className="wisp-upgrade"
                      type="button"
                      aria-label={
                        max ? `${name} レベル最大` : `${name}を強化 炎${price}個で毎秒プラス${gain}`
                      }
                      disabled={max || game.fire < price}
                      onClick={(event) => {
                        if (event.detail === 0 && !level) focusPrize.current = id
                        dispatch(id)
                        setMessage(
                          level ? `${name}をレベル${level + 1}に強化` : `${work.title}を見つけた！`,
                        )
                      }}
                    >
                      {max ? (
                        '最大'
                      ) : (
                        <>
                          <span>
                            <Fire />
                            {price}
                          </span>
                          強化
                          {game.fire < price && (
                            <span
                              className="wisp-charge"
                              aria-hidden="true"
                              style={{ transform: `scaleX(${game.fire / price})` }}
                            />
                          )}
                        </>
                      )}
                    </button>
                  )}
                </li>
              )
            })}
          </ul>
          <span className="visually-hidden" aria-live="polite">
            {message}
          </span>
        </div>
      </div>
    </>
  )
}

import { useEffect } from 'react'
import { Button, Card } from 'react-bootstrap'
import { Trehot } from '../components/Trehot'
import { WispGame } from '../components/WispGame'
import { ExternalLink } from '../components/ExternalLink'
import { HeroWispParade } from '../components/HeroWispParade'
import { OfficialLinkIcon } from '../components/OfficialLinkIcon'
import { UiIcon } from '../components/UiIcon'
import { WorkCard } from '../components/WorkCard'
import type {
  ActivityArea,
  ExternalLink as ExternalLinkData,
  HomeContent,
  SiteProfile,
  Work,
} from '../content/types'

interface HomePageProps {
  profile: SiteProfile
  activityAreas: readonly ActivityArea[]
  works: readonly Work[]
  externalLinks: readonly ExternalLinkData[]
  homeContent: HomeContent
}

export function HomePage({
  profile,
  activityAreas,
  works,
  externalLinks,
  homeContent,
}: HomePageProps) {
  useEffect(() => {
    // クライアント描画時はブラウザのアンカー移動より後にゲームがDOMに加わる。
    if (window.location.hash === '#wisp' && window.scrollY === 0) {
      document.getElementById('wisp')?.scrollIntoView({ behavior: 'instant' })
    }
  }, [])

  const entranceWorks = works
    .filter((work) => work.featuredOrder !== null)
    .sort((left, right) => (left.featuredOrder ?? 0) - (right.featuredOrder ?? 0))
  const activityAreaById = new Map(activityAreas.map((area) => [area.id, area]))
  const externalLinkById = new Map(externalLinks.map((link) => [link.id, link]))
  const primaryLinks = homeContent.primaryLinks.map(({ linkId, label }) => ({
    link: getRequiredItem(externalLinkById, linkId, `home.primaryLinks.${linkId}`),
    label,
  }))

  return (
    <>
      <section className="hero">
        <HeroWispParade />
        <div className="container hero__foreground">
          <div className="hero__content">
            <h1>
              <span>{profile.name}</span>
              <small>{profile.reading}</small>
            </h1>
            <p className="hero__tagline">{profile.tagline}</p>
            <div className="hero__introduction">
              {homeContent.introduction.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
            <div className="hero__actions">
              <Button role="link" variant="hero-primary" className="action-link" href="/works/">
                制作を見る
                <UiIcon name="arrow-right" width="16" height="16" />
              </Button>
              <a className="hero__play" href="#wisp">
                ウィスプで遊ぶ
              </a>
            </div>
          </div>
          <Trehot />
        </div>
      </section>

      <section className="section-shell section-shell--surface" aria-labelledby="entrance-title">
        <div className="container">
          <div className="section-heading-row">
            <h2 className="section-title" id="entrance-title">
              代表作
            </h2>
            <a className="text-link-arrow section-heading-row__action" href="/works/">
              掲載作品をすべて見る
              <UiIcon name="arrow-right" width="16" height="16" />
            </a>
          </div>
          <ul className="work-card-grid work-card-grid--featured" aria-label="代表作">
            {entranceWorks.map((work) => (
              <li key={work.id}>
                <WorkCard work={work} />
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="wisp" className="section-shell wisp-section" aria-labelledby="activity-title">
        <div className="container">
          <WispGame works={works} introductions={homeContent.wispWorks} />
          <nav className="activity-links" aria-label="活動別に見る">
            {homeContent.activities.map((item) => {
              const area = getRequiredItem(
                activityAreaById,
                item.areaId,
                `home.activities.${item.areaId}`,
              )
              return item.kind === 'works' ? (
                <a key={item.areaId} href={`/works/?category=${item.category}#work-index`}>
                  {item.label}
                  <UiIcon name="arrow-right" width="16" height="16" />
                </a>
              ) : (
                <ExternalLink
                  key={item.areaId}
                  href={getRequiredUrl(area.url, `activityAreas.${area.id}.url`)}
                >
                  <img src={item.image} alt="" loading="lazy" width="22" height="22" />
                  {item.label} <span>{item.destinationLabel}</span>
                </ExternalLink>
              )
            })}
          </nav>
        </div>
      </section>

      <section className="section-shell section-shell--surface" aria-labelledby="links-title">
        <div className="container links-preview-home">
          <div className="section-heading-row section-heading-row--compact">
            <h2 className="section-title" id="links-title">
              公式リンク
            </h2>
            <a className="text-link-arrow" href="/profile/#official-links">
              すべて見る
              <UiIcon name="arrow-right" width="16" height="16" />
            </a>
          </div>
          <ul className="official-link-tiles" aria-label="主な公式リンク">
            {primaryLinks.map(({ link, label }) => (
              <li key={link.id}>
                <Card as={ExternalLink} href={link.url}>
                  <OfficialLinkIcon linkId={link.id} category={link.category} />
                  <strong>{label}</strong>
                </Card>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  )
}

function getRequiredItem<T>(items: ReadonlyMap<string, T>, key: string, path: string): T {
  const item = items.get(key)
  if (item === undefined) {
    throw new Error(`参照先が見つかりません: ${path}`)
  }
  return item
}

function getRequiredUrl(url: string | undefined, path: string): string {
  if (url === undefined) {
    throw new Error(`URLが見つかりません: ${path}`)
  }
  return url
}

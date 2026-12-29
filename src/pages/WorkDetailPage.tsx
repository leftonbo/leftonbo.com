import { Button } from 'react-bootstrap'
import { categoryLabels, roleLabels } from '../app/presentation'
import { ExternalLink } from '../components/ExternalLink'
import { UiIcon } from '../components/UiIcon'
import { WorkMark } from '../components/WorkMark'
import { XPostEmbed } from '../components/XPostEmbed'
import type { Work } from '../content/types'
import { formatJapaneseDate } from '../utils/date'

interface WorkDetailPageProps {
  work: Work
  works: readonly Work[]
}

export function WorkDetailPage({ work, works }: WorkDetailPageProps) {
  const categoryWorks = works.filter((item) => item.category === work.category)
  const currentIndex = categoryWorks.findIndex((item) => item.id === work.id)
  const previousWork = currentIndex > 0 ? categoryWorks[currentIndex - 1] : undefined
  const nextWork = currentIndex >= 0 ? categoryWorks[currentIndex + 1] : undefined
  const headerMedia = work.heroMedia
  const singleCaption = work.media.length === 1 ? work.media[0]?.caption : undefined
  const galleryTitle = singleCaption || (work.vketExhibition ? 'ブースの様子' : '作品画像')
  const catalogSource = work.sources.find((source) => source.role === 'catalog')
  const eventPostSource = work.sources.find((source) => source.role === 'event-post')
  const videoSource = work.sources.find((source) => source.role === 'video')
  const primaryLink = work.links.find((link) => link.tags.includes('primary'))
  const actionLinks = work.links.filter((link) => link.tags.includes('action'))
  const relatedLinks = work.links.filter((link) => link.tags.includes('related'))

  return (
    <article className="work-detail">
      <div className="container">
        <nav className="breadcrumbs" aria-label="パンくず">
          <ol>
            <li>
              <a href="/">ホーム</a>
            </li>
            <li>
              <a href="/works/">制作</a>
            </li>
            <li>
              <a href={`/works/?category=${work.category}#work-index`}>
                {categoryLabels[work.category]}
              </a>
            </li>
            <li aria-current="page">{work.title}</li>
          </ol>
        </nav>
        <header className="work-detail__hero">
          {headerMedia || !eventPostSource ? (
            <div
              className={`work-detail__visual${headerMedia ? '' : ' work-detail__visual--fallback'}`}
            >
              {headerMedia ? (
                <img
                  src={headerMedia.url}
                  alt={headerMedia.alt}
                  width="16"
                  height="10"
                  loading="eager"
                  decoding="async"
                  fetchPriority="high"
                />
              ) : (
                <WorkMark category={work.category} />
              )}
            </div>
          ) : null}
          <div className="work-detail__title">
            <h1>{work.title}</h1>
            <p>{work.summary}</p>
            <div className="work-detail__actions">
              {work.status === 'archived' && work.links.length === 0 && (
                <Button type="button" variant="primary" className="action-link" disabled>
                  公開終了
                </Button>
              )}
              {primaryLink ? (
                <div className="work-detail__primary-action">
                  {primaryLink.disabled ? (
                    <span className="btn btn-primary action-link disabled" aria-disabled="true">
                      {primaryLink.label}
                    </span>
                  ) : (
                    <Button
                      role="link"
                      variant="primary"
                      className="action-link"
                      href={primaryLink.url}
                    >
                      {primaryLink.label}
                      <UiIcon
                        className="external-mark"
                        name="box-arrow-up-right"
                        width="16"
                        height="16"
                      />
                    </Button>
                  )}
                  {primaryLink.note ? (
                    <p className="work-detail__action-note">{primaryLink.note}</p>
                  ) : null}
                </div>
              ) : null}
              {work.relatedEdition && (
                <a
                  className="text-link-arrow align-self-center"
                  href={`/works/${work.relatedEdition.slug}/`}
                >
                  {work.relatedEdition.label}
                  <UiIcon name="arrow-right" width="16" height="16" />
                </a>
              )}
              {actionLinks.map((link) =>
                link.disabled ? (
                  <span
                    className="btn btn-outline-primary action-link disabled"
                    aria-disabled="true"
                    key={link.url}
                  >
                    {link.label}
                  </span>
                ) : (
                  <Button
                    role="link"
                    variant="outline-primary"
                    className="action-link"
                    href={link.url}
                    key={link.url}
                  >
                    {link.label}
                    <UiIcon
                      className="external-mark"
                      name="box-arrow-up-right"
                      width="16"
                      height="16"
                    />
                  </Button>
                ),
              )}
            </div>
          </div>
        </header>

        <div className="work-detail__content">
          <div className="work-story">
            <section
              className="work-detail__introduction"
              aria-labelledby="work-introduction-title"
            >
              <h2 id="work-introduction-title">作品紹介</h2>
              {work.introduction.map((paragraph, index) => (
                <p key={`${work.id}-introduction-${index}`}>{paragraph}</p>
              ))}
              {work.relatedSlugs && (
                <ul className="work-connections" aria-label="関連作品">
                  {work.relatedSlugs.map((slug) => {
                    const other = works.find((item) => item.slug === slug)
                    if (!other) throw new Error('関連作品が見つかりません: ' + slug)
                    return (
                      <li key={slug}>
                        <a href={`/works/${slug}/`}>
                          {other.heroMedia && (
                            <img
                              width="72"
                              height="48"
                              loading="lazy"
                              alt=""
                              src={other.heroMedia.url}
                            />
                          )}
                          {other.title} →
                        </a>
                      </li>
                    )
                  })}
                </ul>
              )}
            </section>
            {work.video && (
              <section className="work-film" aria-labelledby="work-film-title">
                <h2 id="work-film-title">紹介動画</h2>
                <video
                  controls
                  playsInline
                  preload="none"
                  aria-labelledby="work-film-title"
                  aria-describedby="work-film-description"
                  poster={work.video.poster}
                  src={work.video.url}
                >
                  <track kind="captions" srcLang="ja" label="日本語" src={work.video.captions} />
                </video>
                <p id="work-film-description">{work.video.description}</p>
                <a href={work.video.url}>動画ファイルを開く（MP4）</a>
              </section>
            )}
            {videoSource ? (
              <section aria-labelledby="work-video-title">
                <h2 id="work-video-title">紹介動画</h2>
                <Button
                  role="link"
                  variant="outline-primary"
                  className="action-link"
                  href={videoSource.url}
                >
                  YouTubeで紹介動画を見る
                  <UiIcon
                    className="external-mark"
                    name="box-arrow-up-right"
                    width="16"
                    height="16"
                  />
                </Button>
              </section>
            ) : null}
          </div>
          <section className="work-facts" aria-labelledby="work-facts-title">
            <h2 id="work-facts-title">作品情報</h2>
            <dl className="fact-list">
              <div>
                <dt>カテゴリ</dt>
                <dd>{categoryLabels[work.category]}</dd>
              </div>
              {work.role !== 'pending-confirmation' ? (
                <div>
                  <dt>関わり方</dt>
                  <dd>{roleLabels[work.role]}</dd>
                </div>
              ) : null}
              {work.period ? (
                <div>
                  <dt>制作時期</dt>
                  <dd>{work.period}</dd>
                </div>
              ) : null}
              {work.firstPublishedAt ? (
                <div>
                  <dt>初公開日</dt>
                  <dd>
                    <time dateTime={work.firstPublishedAt}>
                      {formatJapaneseDate(work.firstPublishedAt)}
                    </time>
                  </dd>
                </div>
              ) : null}
              {work.vketExhibition ? (
                <div>
                  <dt>出展ワールド</dt>
                  <dd>
                    {work.vketExhibition.world.url ? (
                      <ExternalLink href={work.vketExhibition.world.url}>
                        {work.vketExhibition.world.name}
                      </ExternalLink>
                    ) : (
                      <>
                        {work.vketExhibition.world.name}
                        <span className="fact-list__note">Public Link 未公開</span>
                      </>
                    )}
                  </dd>
                </div>
              ) : null}
              {catalogSource ? (
                <div>
                  <dt>カタログ</dt>
                  <dd>
                    <ExternalLink href={catalogSource.url}>{catalogSource.label}</ExternalLink>
                  </dd>
                </div>
              ) : null}
              {work.gameDetails ? (
                <div>
                  <dt>ジャンル</dt>
                  <dd>{work.gameDetails.genre}</dd>
                </div>
              ) : null}
              {work.gameDetails?.developmentTool ? (
                <div>
                  <dt>制作ツール</dt>
                  <dd>{work.gameDetails.developmentTool}</dd>
                </div>
              ) : null}
              {relatedLinks.length > 0 ? (
                <div>
                  <dt>関連リンク</dt>
                  <dd>
                    <ul className="fact-list__links">
                      {relatedLinks.map((link) => (
                        <li key={link.url}>
                          {link.disabled ? (
                            <span className="work-link-disabled">{link.label}（公開終了）</span>
                          ) : (
                            <ExternalLink href={link.url}>{link.label}</ExternalLink>
                          )}
                          {link.note ? <small>{link.note}</small> : null}
                        </li>
                      ))}
                    </ul>
                  </dd>
                </div>
              ) : null}
            </dl>
          </section>
        </div>

        {eventPostSource ? (
          <section className="work-event-post" aria-labelledby="work-event-post-title">
            <h2 id="work-event-post-title">開催時のX投稿</h2>
            <XPostEmbed url={eventPostSource.url} />
          </section>
        ) : null}

        {work.media.length > 0 ? (
          <section className="work-gallery" aria-labelledby="work-gallery-title">
            <div className="work-gallery__heading">
              <h2 id="work-gallery-title">{galleryTitle}</h2>
              {work.media.length > 1 && <p>{work.media.length}点</p>}
            </div>
            <ul>
              {work.media.map((media, index) => (
                <li key={media.url} className={index === 0 ? 'work-gallery__hero' : undefined}>
                  <figure>
                    <img
                      src={media.url}
                      alt={media.alt}
                      width="16"
                      height="9"
                      loading="lazy"
                      decoding="async"
                    />
                    {((!singleCaption && media.caption) || media.credit) && (
                      <figcaption>
                        {!singleCaption && media.caption && <p>{media.caption}</p>}
                        {media.credit && (
                          <span className="work-gallery__credit">{media.credit}</span>
                        )}
                      </figcaption>
                    )}
                  </figure>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <nav className="work-neighbors" aria-label="同じカテゴリの制作">
          {previousWork ? (
            <a href={`/works/${previousWork.slug}/`}>
              <span>
                <UiIcon name="arrow-left" width="14" height="14" />
                前の制作
              </span>
              <strong>{previousWork.title}</strong>
            </a>
          ) : (
            <span />
          )}
          {nextWork ? (
            <a href={`/works/${nextWork.slug}/`}>
              <span>
                次の制作
                <UiIcon name="arrow-right" width="14" height="14" />
              </span>
              <strong>{nextWork.title}</strong>
            </a>
          ) : (
            <a href={`/works/?category=${work.category}#work-index`}>
              <span>
                一覧へ
                <UiIcon name="arrow-right" width="14" height="14" />
              </span>
              <strong>{categoryLabels[work.category]}</strong>
            </a>
          )}
        </nav>
      </div>
    </article>
  )
}

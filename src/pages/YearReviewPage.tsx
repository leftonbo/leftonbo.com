import { useState } from 'react'
import { Modal } from 'react-bootstrap'
import { ExternalLink } from '../components/ExternalLink'
import { UiIcon } from '../components/UiIcon'
import type { Work } from '../content/types'
import type { YearEntry, YearPhoto, YearReview } from '../content/years/types'

interface YearReviewPageProps {
  review: YearReview
  works: readonly Work[]
}

export function YearReviewPage({ review, works }: YearReviewPageProps) {
  const [openEntry, setOpenEntry] = useState<YearEntry | null>(null)
  const [isOpen, setIsOpen] = useState(false)
  const entryById = new Map(
    review.months.flatMap(({ entries }) => entries.map((entry) => [entry.id, entry])),
  )

  return (
    <article className="year-review">
      <header className="container year-hero">
        <div className="year-hero__copy">
          <h1>
            {/* 狭い画面で「ふりかえり」の途中では折り返さない。 */}
            <span>{review.year}年の</span>
            <span>ふりかえり</span>
          </h1>
          {review.introduction.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
          <nav aria-label="月へ移動">
            <ul className="year-months">
              {review.months.map(({ month }) => (
                <li key={month}>
                  <a href={`#month-${month}`}>{month}月</a>
                </li>
              ))}
              <li>
                <a href="#made">作ったもの</a>
              </li>
            </ul>
          </nav>
        </div>
        <div className="year-hero__prints" aria-hidden="true">
          {review.coverEntryIds.map((id) => (
            <span className="print" key={id}>
              <PrintImage photo={requireItem(entryById, id).photo} decorative />
            </span>
          ))}
        </div>
      </header>

      {review.months.map(({ month, entries }) => (
        <section
          className="container year-month"
          aria-labelledby={`month-${month}`}
          key={`${review.year}-${month}`}
        >
          <h2 id={`month-${month}`}>{month}月</h2>
          <ol className="year-entries">
            {entries.map((entry) => (
              <li className="year-entry" key={entry.id}>
                <button
                  type="button"
                  className="print"
                  aria-label={`${entry.title}の写真を大きく見る`}
                  onClick={() => {
                    setOpenEntry(entry)
                    setIsOpen(true)
                  }}
                >
                  <PrintImage photo={entry.photo} />
                  <span className="print__caption">{entry.photo.caption}</span>
                </button>
                <div className="year-entry__copy">
                  <p className="year-entry__date">{entry.date}</p>
                  <h3>{entry.title}</h3>
                  {entry.paragraphs.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                  {entry.workSlugs?.map((slug) => (
                    <a className="year-entry__work" href={`/works/${slug}/`} key={slug}>
                      {requireWork(works, slug).title}
                      <UiIcon name="arrow-right" width="14" height="14" />
                    </a>
                  ))}
                </div>
              </li>
            ))}
          </ol>
        </section>
      ))}

      <section className="section-shell section-shell--surface" aria-labelledby="made">
        <div className="container">
          <h2 className="section-title" id="made">
            今年作ったもの
          </h2>
          <ul className="year-made">
            {review.madeWorkSlugs.map((slug) => {
              const work = requireWork(works, slug)
              return (
                <li key={slug}>
                  <a href={`/works/${slug}/`}>
                    {work.heroMedia && (
                      <img
                        src={work.heroMedia.url}
                        alt=""
                        width="320"
                        height="180"
                        loading="lazy"
                      />
                    )}
                    <strong>{work.title}</strong>
                  </a>
                </li>
              )
            })}
          </ul>
          <h3 className="year-made__heading">ブラウザで遊べるもの</h3>
          <ul className="year-made__links">
            {review.madeLinks.map(({ title, url }) => (
              <li key={url}>
                <ExternalLink href={url}>{title}</ExternalLink>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <Modal
        show={isOpen}
        onHide={() => setIsOpen(false)}
        onExited={() => setOpenEntry(null)}
        size="xl"
        centered
        aria-labelledby="year-photo-title"
        contentClassName="year-photo"
      >
        <Modal.Header closeButton closeLabel="閉じる">
          <Modal.Title as="h2" id="year-photo-title">
            {openEntry?.title}
          </Modal.Title>
        </Modal.Header>
        {openEntry && (
          <Modal.Body>
            <img
              src={openEntry.photo.url}
              alt={openEntry.photo.alt}
              width={openEntry.photo.width}
              height={openEntry.photo.height}
            />
            <p>{openEntry.photo.caption}</p>
          </Modal.Body>
        )}
      </Modal>
    </article>
  )
}

function PrintImage({ photo, decorative = false }: { photo: YearPhoto; decorative?: boolean }) {
  return (
    <img
      src={photo.smallUrl ?? photo.url}
      srcSet={photo.smallUrl ? `${photo.smallUrl} 720w, ${photo.url} ${photo.width}w` : undefined}
      sizes={
        photo.smallUrl
          ? decorative
            ? '(max-width: 767.98px) 60vw, 24rem'
            : '(max-width: 767.98px) 92vw, 40rem'
          : undefined
      }
      alt={decorative ? '' : photo.alt}
      width={photo.width}
      height={photo.height}
      loading={decorative ? 'eager' : 'lazy'}
      decoding="async"
    />
  )
}

function requireWork(works: readonly Work[], slug: string): Work {
  const work = works.find((item) => item.slug === slug)
  if (!work) throw new Error(`作品が見つかりません: ${slug}`)
  return work
}

function requireItem<T>(items: ReadonlyMap<string, T>, key: string): T {
  const item = items.get(key)
  if (item === undefined) throw new Error(`参照先が見つかりません: ${key}`)
  return item
}

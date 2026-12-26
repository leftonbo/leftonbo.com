import { Card } from 'react-bootstrap'
import { categoryLabels, roleLabels } from '../app/presentation'
import type { Work } from '../content/types'
import { WorkMark } from './WorkMark'

interface WorkCardProps {
  work: Work
  heading?: 'h2' | 'h3'
}

export function WorkCard({ work, heading: Heading = 'h3' }: WorkCardProps) {
  const preview = work.heroMedia
  const detailHref = `/works/${work.slug}/`

  return (
    <Card as="article" className="work-card">
      <a className="work-card__link" href={detailHref}>
        <div className={`work-card__visual${preview ? '' : ' work-card__visual--fallback'}`}>
          {preview ? (
            <img
              src={preview.url}
              alt={preview.alt}
              width="16"
              height="10"
              loading={work.featuredOrder !== null && work.featuredOrder <= 2 ? 'eager' : 'lazy'}
              decoding="async"
            />
          ) : (
            <WorkMark category={work.category} />
          )}
        </div>
        <Card.Body className="work-card__body">
          <ul className="work-card__tags" aria-label="作品情報">
            <li>{categoryLabels[work.category]}</li>
            {work.period ? <li>{work.period}</li> : null}
            {work.role !== 'pending-confirmation' ? <li>{roleLabels[work.role]}</li> : null}
          </ul>
          <Heading>
            {work.title
              .split(/([ァ-ヺー]{4,})/u)
              .filter(Boolean)
              .map((part, index, parts) =>
                parts.length === 1 ? (
                  part
                ) : (
                  <span key={index} className="work-card__word">
                    {part}
                  </span>
                ),
              )}
          </Heading>
          <p>{work.summary}</p>
        </Card.Body>
      </a>
    </Card>
  )
}

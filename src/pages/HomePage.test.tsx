import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { homeContent } from '../content/home'
import { activityAreas, externalLinks, siteProfile } from '../content/site'
import type { HomeContent } from '../content/types'
import { works } from '../content/works'
import { HomePage } from './HomePage'

describe('HomePage', () => {
  it('活動カードはカテゴリ名だけで一覧へ案内し、外部サイトの案内は残す', () => {
    render(
      <HomePage
        profile={siteProfile}
        activityAreas={activityAreas}
        works={works}
        externalLinks={externalLinks}
        homeContent={homeContent}
      />,
    )

    for (const activity of homeContent.activities) {
      if (activity.kind === 'works') {
        expect(screen.getByRole('link', { name: activity.label })).toHaveAttribute(
          'href',
          `/works/?category=${activity.category}#work-index`,
        )
      } else {
        expect(screen.getByText(activity.destinationLabel)).toBeInTheDocument()
      }
    }
  })

  it('必須の参照先が欠けている場合は明示的に失敗する', () => {
    const invalidHomeContent = {
      ...homeContent,
      primaryLinks: [{ linkId: 'missing-link', label: 'Missing' }],
    } satisfies HomeContent

    expect(() =>
      render(
        <HomePage
          profile={siteProfile}
          activityAreas={activityAreas}
          works={works}
          externalLinks={externalLinks}
          homeContent={invalidHomeContent}
        />,
      ),
    ).toThrow('参照先が見つかりません: home.primaryLinks.missing-link')
  })
})

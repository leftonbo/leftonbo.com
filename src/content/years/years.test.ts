import { describe, expect, it } from 'vitest'
import { works } from '../works'
import { yearReviews } from '.'

const publicImages = new Set(Object.keys(import.meta.glob('/public/images/**/*')))

describe.each(yearReviews)('$year年のふりかえり', (review) => {
  const entries = review.months.flatMap((month) => month.entries)

  it('掲載する画像がすべて公開フォルダーにある', () => {
    const urls = [
      review.socialImage.url,
      ...entries.flatMap(({ photo }) => [photo.url, photo.smallUrl ?? photo.url]),
    ]
    expect(urls.filter((url) => !publicImages.has(`/public${url}`))).toEqual([])
  })

  it('参照する作品と出来事が存在し、出来事のidが重複しない', () => {
    const slugs = new Set(works.map((work) => work.slug))
    const referenced = [
      ...review.madeWorkSlugs,
      ...entries.flatMap((entry) => entry.workSlugs ?? []),
    ]
    expect(referenced.filter((slug) => !slugs.has(slug))).toEqual([])

    const ids = entries.map((entry) => entry.id)
    expect(new Set(ids).size).toBe(ids.length)
    expect(review.coverEntryIds.filter((id) => !ids.includes(id))).toEqual([])
  })
})

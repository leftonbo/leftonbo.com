import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { works } from '../content/works'
import { yearReviews } from '../content/years'
import { YearReviewPage } from './YearReviewPage'

describe('YearReviewPage', () => {
  it.each(yearReviews)('$year年の月と出来事をすべて表示する', (review) => {
    render(<YearReviewPage review={review} works={works} />)

    for (const { month, entries } of review.months) {
      const section = screen.getByRole('region', { name: `${month}月` })
      for (const entry of entries) {
        expect(within(section).getByRole('heading', { name: entry.title })).toBeInTheDocument()
      }
    }
  })

  it('写真を押すと大きく開き、閉じると元の写真へ戻る', async () => {
    const user = userEvent.setup()
    const review = yearReviews[0]
    const entry = review?.months[0]?.entries[0]
    if (!review || !entry) throw new Error('表示の検証に使う出来事がありません。')
    render(<YearReviewPage review={review} works={works} />)

    const print = screen.getByRole('button', { name: `${entry.title}の写真を大きく見る` })
    await user.click(print)
    const dialog = await screen.findByRole('dialog', { name: entry.title })
    expect(within(dialog).getByRole('img', { name: entry.photo.alt })).toHaveAttribute(
      'src',
      entry.photo.url,
    )

    await user.click(within(dialog).getByRole('button', { name: '閉じる' }))
    // フォーカスは、閉じる動きが終わってから戻る。
    await waitFor(() => expect(print).toHaveFocus())
  })
})

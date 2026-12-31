export interface YearPhoto {
  /** 大きく表示するときの画像。 */
  readonly url: string
  /** 並べて表示するときの、幅720pxの画像。 */
  readonly smallUrl?: string
  readonly width: number
  readonly height: number
  readonly alt: string
  /** 写真の枠に書く、撮った日や場所。 */
  readonly caption: string
}

export interface YearEntry {
  readonly id: string
  readonly date: string
  readonly title: string
  readonly paragraphs: readonly string[]
  readonly photo: YearPhoto
  readonly workSlugs?: readonly string[]
}

export interface YearMonth {
  readonly month: number
  readonly entries: readonly YearEntry[]
}

export interface YearMadeLink {
  readonly title: string
  readonly url: string
}

export interface YearReview {
  readonly year: number
  readonly title: string
  readonly description: string
  readonly introduction: readonly string[]
  /** 公開した日。公開するまでは`null`。 */
  readonly publishedAt: string | null
  readonly socialImage: { readonly url: string; readonly alt: string }
  /** 冒頭に重ねる写真。`YearEntry`の`id`で指定する。 */
  readonly coverEntryIds: readonly string[]
  readonly months: readonly YearMonth[]
  readonly madeWorkSlugs: readonly string[]
  readonly madeLinks: readonly YearMadeLink[]
}

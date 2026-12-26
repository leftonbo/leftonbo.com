import { describe, expect, it } from 'vitest'
import tokensCss from './tokens.css?raw'

describe('font family tokens', () => {
  it('題字には専用書体を使い、数値は本文と同じ書体で表示する', () => {
    expect(tokensCss).toMatch(/--font-sans:\s*var\(--bs-font-sans-serif\);/)
    expect(tokensCss).toMatch(/--font-display:\s*'RocknRoll One',\s*var\(--font-sans\);/)
    expect(tokensCss).toMatch(/--font-data:\s*var\(--font-sans\);/)
  })

  it('does not retain the former platform-dependent display or monospace stacks', () => {
    expect(tokensCss).not.toMatch(/Avenir Next|BIZ UDPGothic|ui-monospace|SFMono-Regular/)
    expect(tokensCss).not.toMatch(/Cascadia Code|Roboto Mono|monospace/)
  })
})

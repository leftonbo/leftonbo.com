import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { Trehot } from './Trehot'
import { createTrehotScene } from './trehot-scene'

vi.mock('./trehot-scene', () => ({ createTrehotScene: vi.fn() }))

afterEach(() => vi.unstubAllGlobals())

it('読み込み中は何も表示せず、3Dを描画できなくなったときだけイラストに切り替える', async () => {
  vi.stubGlobal('WebGL2RenderingContext', class {})
  const scene = { update: vi.fn(), dispose: vi.fn() }
  let finishLoading!: (value: typeof scene) => void
  const pending = new Promise<typeof scene>((resolve) => {
    finishLoading = resolve
  })
  vi.mocked(createTrehotScene).mockReturnValue(pending)
  const props = { onTap: vi.fn(), hint: 'トレホットにタッチ', tapId: 0 }
  const { container, rerender } = render(<Trehot {...props} pose="look" />)
  expect(screen.getByText(props.hint)).not.toBeVisible()
  expect(container.querySelector('svg use')).toBeNull()
  const canvas = container.querySelector('canvas')
  if (!canvas) throw new Error('3Dの描画領域がありません。')
  rerender(<Trehot {...props} pose="touch" tapId={1} />)
  expect(canvas).not.toBeVisible()
  finishLoading(scene)
  await waitFor(() => expect(canvas).toBeVisible())
  const button = screen.getByRole('button', { name: props.hint })
  expect(container.querySelector('svg use')).toBeNull()
  await waitFor(() => expect(scene.update).toHaveBeenCalledWith('touch', 0, 0, 1))
  rerender(<Trehot {...props} pose="touch" tapId={2} />)
  expect(scene.update).toHaveBeenLastCalledWith('touch', 0, 0, 2)

  fireEvent(canvas, new Event('webglcontextlost'))
  expect(scene.dispose).toHaveBeenCalledOnce()
  expect(canvas).not.toBeVisible()
  expect(container.querySelector('.trehot__pose')).toBeVisible()
  fireEvent.click(button)
  expect(props.onTap).toHaveBeenCalledOnce()
  rerender(<Trehot {...props} pose="sparkle" />)
  expect(container.querySelector('[data-pose="sparkle"]')).toBeVisible()
})

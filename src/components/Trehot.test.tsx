import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, it, vi } from 'vitest'
import { Trehot } from './Trehot'
import { createTrehotScene } from './trehot-scene'

vi.mock('./trehot-scene', () => ({ createTrehotScene: vi.fn() }))

afterEach(() => vi.unstubAllGlobals())

it('読み込み中の操作を3Dに引き継ぎ、描画できなくなっても次の表情に進める', async () => {
  vi.stubGlobal('WebGL2RenderingContext', class {})
  const scene = { update: vi.fn(), dispose: vi.fn() }
  let finishLoading!: (value: typeof scene) => void
  const pending = new Promise<typeof scene>((resolve) => {
    finishLoading = resolve
  })
  vi.mocked(createTrehotScene).mockReturnValue(pending)
  const user = userEvent.setup()
  const { container } = render(<Trehot />)
  const button = screen.getByRole('button', { name: 'トレホットにタッチ' })
  const canvas = container.querySelector('canvas')
  if (!canvas) throw new Error('3Dの描画領域がありません。')
  await user.click(button)
  expect(canvas).not.toBeVisible()
  finishLoading(scene)
  await waitFor(() => expect(canvas).toBeVisible())
  expect(scene.update).toHaveBeenCalledWith('wave', 0, 0)

  fireEvent(canvas, new Event('webglcontextlost'))
  expect(scene.dispose).toHaveBeenCalledOnce()
  expect(canvas).not.toBeVisible()
  await user.click(button)
  expect(screen.getByRole('status')).toHaveTextContent('おじぎ')
})

import { createDecipheriv } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { expect, it } from 'vitest'
import { modelKey } from '../src/components/trehot-model-key'

it('コミットされた鍵で、対になる暗号化済みモデルを復号できる', async () => {
  const file = await readFile(resolve('src/components/trehot-model.bin'))
  const key = Buffer.from(modelKey, 'base64')
  const decipher = createDecipheriv('aes-256-gcm', key, file.subarray(0, 12))
  decipher.setAuthTag(file.subarray(-16))
  decipher.update(file.subarray(12, -16))
  // 片方だけ更新すると認証タグが合わず、ここで例外になる。
  expect(() => decipher.final()).not.toThrow()
})

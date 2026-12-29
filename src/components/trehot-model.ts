import {
  BufferAttribute,
  BufferGeometry,
  DoubleSide,
  Mesh,
  MeshStandardMaterial,
  RepeatWrapping,
  SRGBColorSpace,
  Texture,
} from 'three'
import modelUrl from './trehot-model.bin?url'
import { modelKey } from './trehot-model-key'

/**
 * scripts/pack-trehot.mjs が作った暗号化済みのモデルを読み込む。
 * 鍵もこのコードも閲覧者に届くため、防げるのはファイルをそのまま保存して使うことまで。
 * crypto.subtle を使うので、HTTPS か localhost でしか読み込めない。
 */
export async function loadTrehotModel() {
  const response = await fetch(modelUrl)
  if (!response.ok) throw new Error(`モデルを取得できません（${response.status}）。`)
  const file = await response.arrayBuffer()
  const secret = Uint8Array.from(atob(modelKey), (char) => char.charCodeAt(0))
  const key = await crypto.subtle.importKey('raw', secret, 'AES-GCM', false, ['decrypt'])
  const iv = file.slice(0, 12)
  const data = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, file.slice(12))

  const [vertexCount = 0, indexCount = 0, morphCount = 0] = new Uint32Array(data, 0, 3)
  let offset = 12
  function align() {
    offset += -offset & 3
  }
  function unpack(size: number) {
    const scale = new Float32Array(data, offset, 1)[0] ?? 0
    const packed = new Int16Array(data, offset + 4, vertexCount * size)
    offset += 4 + packed.byteLength
    align()
    return new BufferAttribute(
      Float32Array.from(packed, (value) => value * scale),
      size,
    )
  }

  const geometry = new BufferGeometry()
  geometry.setIndex(new BufferAttribute(new Uint16Array(data, offset, indexCount), 1))
  offset += indexCount * 2
  align()
  geometry.setAttribute('position', unpack(3))
  geometry.setAttribute('normal', unpack(3))
  geometry.setAttribute('uv', unpack(2))
  geometry.morphAttributes.position = Array.from({ length: morphCount }, () => unpack(3))
  geometry.morphTargetsRelative = true

  const image = await createImageBitmap(new Blob([new Uint8Array(data, offset)]), {
    premultiplyAlpha: 'none',
    colorSpaceConversion: 'none',
  })
  const map = new Texture(image)
  map.flipY = false
  map.colorSpace = SRGBColorSpace
  map.wrapS = map.wrapT = RepeatWrapping
  map.needsUpdate = true
  return new Mesh(
    geometry,
    new MeshStandardMaterial({ map, metalness: 0, roughness: 1, side: DoubleSide }),
  )
}

#!/usr/bin/env node

// 使い方: node scripts/pack-trehot.mjs <サイト用に書き出したtrehot.glb>
// 大元はVRChatアバター（Avatar-Trehot）のBlenderデータで、glbはそこからサイト用に軽くした中間ファイル。
// どちらも公開リポジトリに入れず、このスクリプトの出力だけをコミットする。

import { readFile, writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { Euler, Matrix4, Quaternion, Vector3 } from 'three'

const OUTPUT_DIR = resolve(dirname(fileURLToPath(import.meta.url)), '../src/components')

// この並びは trehot-scene.ts で渡す変形の重みの順番と一致させる。
// 腕は Rest と Raise の重みの和が常に1なので、Rest を基準の形に含め、差分だけを残す。
const EXPRESSIONS = ['Hau', 'GuruGuru', 'Kirakira', 'Niko', 'Mouth_OpenWide']

// trehot-scene.ts で同時に現れる表情の組み合わせ。
const FACES = [
  {},
  { Hau: 1 },
  { GuruGuru: 1 },
  { Kirakira: 1 },
  { Niko: 1, Mouth_OpenWide: 0.33 },
  { Mouth_OpenWide: 0.5 },
]
const ARMS = [0, 0.5, 1]
const RASTER_SIZE = 640

function readGlb(file) {
  const jsonLength = file.readUInt32LE(12)
  const gltf = JSON.parse(file.toString('utf8', 20, 20 + jsonLength))
  const binary = file.subarray(28 + jsonLength)
  const types = { 5121: Uint8Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array }
  const sizes = { SCALAR: 1, VEC2: 2, VEC3: 3 }

  function view(index, offset, Type, length) {
    const { byteOffset = 0, byteStride } = gltf.bufferViews[index]
    if (byteStride) throw new Error('byteStride のある glb には対応していません。')
    const start = byteOffset + offset
    return new Type(
      Uint8Array.from(binary.subarray(start, start + length * Type.BYTES_PER_ELEMENT)).buffer,
    )
  }

  function accessor(index) {
    const { bufferView, byteOffset = 0, componentType, count, type, sparse } = gltf.accessors[index]
    const size = sizes[type]
    const Type = types[componentType]
    const values =
      bufferView === undefined
        ? new Type(count * size)
        : view(bufferView, byteOffset, Type, count * size)
    if (sparse) {
      const { indices, values: replaced } = sparse
      const targets = view(
        indices.bufferView,
        indices.byteOffset ?? 0,
        types[indices.componentType],
        sparse.count,
      )
      const data = view(replaced.bufferView, replaced.byteOffset ?? 0, Type, sparse.count * size)
      targets.forEach((target, i) =>
        values.set(data.subarray(i * size, (i + 1) * size), target * size),
      )
    }
    return values
  }

  const image = gltf.images[0]
  const texture = view(
    image.bufferView,
    0,
    Uint8Array,
    gltf.bufferViews[image.bufferView].byteLength,
  )
  return { gltf, accessor, texture }
}

/** 全メッシュを、部品名も階層も持たない1つの形にまとめる。 */
function mergeMeshes({ gltf, accessor }) {
  const merged = {
    position: [],
    normal: [],
    uv: [],
    index: [],
    morphs: [[], ...EXPRESSIONS.map(() => [])],
  }
  const found = new Set()
  for (const node of gltf.nodes) {
    if (node.mesh === undefined) continue
    const mesh = gltf.meshes[node.mesh]
    const [primitive] = mesh.primitives
    if (mesh.primitives.length !== 1)
      throw new Error('マテリアルを分けた glb には対応していません。')
    const matrix = new Matrix4().compose(
      new Vector3(...(node.translation ?? [0, 0, 0])),
      new Quaternion(...(node.rotation ?? [0, 0, 0, 1])),
      new Vector3(...(node.scale ?? [1, 1, 1])),
    )
    const transform = (values, apply) => {
      const result = []
      for (let i = 0; i < values.length; i += 3) {
        result.push(...apply(new Vector3().fromArray(values, i)).toArray())
      }
      return result
    }
    const direction = (values) =>
      transform(values, (v) =>
        v.applyMatrix4(matrix).sub(new Vector3().setFromMatrixPosition(matrix)),
      )
    const position = transform(accessor(primitive.attributes.POSITION), (v) =>
      v.applyMatrix4(matrix),
    )
    const names = mesh.extras?.targetNames ?? []
    const targets = new Map(
      (primitive.targets ?? []).map((target, i) => {
        if (target.NORMAL !== undefined) throw new Error('法線の変形には対応していません。')
        return [names[i], direction(accessor(target.POSITION))]
      }),
    )
    targets.forEach((_, name) => found.add(name))
    const still = new Array(position.length).fill(0)
    const rest = targets.get('Rest') ?? still
    const raise = targets.get('Raise') ?? still
    const first = merged.position.length / 3
    merged.position.push(...position.map((value, i) => value + rest[i]))
    merged.normal.push(
      ...transform(accessor(primitive.attributes.NORMAL), (v) => v.transformDirection(matrix)),
    )
    merged.uv.push(...accessor(primitive.attributes.TEXCOORD_0))
    merged.index.push(...Array.from(accessor(primitive.indices), (value) => value + first))
    merged.morphs[0].push(...raise.map((value, i) => value - rest[i]))
    EXPRESSIONS.forEach((name, i) => merged.morphs[i + 1].push(...(targets.get(name) ?? still)))
  }
  const missing = ['Rest', 'Raise', ...EXPRESSIONS].filter((name) => !found.has(name))
  if (missing.length) throw new Error(`glb にシェイプキーがありません: ${missing.join(', ')}`)
  return merged
}

/** 押したままボタンの外まで動かすと、どの向きからも見えるため、全方向を調べる。 */
function viewRotations() {
  const rotations = []
  for (let pitch = -90; pitch <= 90; pitch += 15) {
    const step = 360 / Math.max(1, Math.round(24 * Math.cos((pitch * Math.PI) / 180)))
    for (let yaw = 0; yaw < 360; yaw += step) {
      rotations.push(
        new Matrix4().makeRotationFromEuler(
          new Euler((pitch * Math.PI) / 180, (yaw * Math.PI) / 180, 0, 'YXZ'),
        ),
      )
    }
  }
  return rotations
}

/** 各向き・表情で実際に1画素でも映る三角形を調べる。 */
function findVisible({ position, index, morphs }) {
  const visible = new Uint8Array(index.length / 3)
  const depth = new Float32Array(RASTER_SIZE ** 2)
  const front = new Int32Array(RASTER_SIZE ** 2)
  const screen = new Float32Array(position.length)
  const scale = RASTER_SIZE / 3
  const rotations = viewRotations()

  for (const face of FACES) {
    for (const arms of ARMS) {
      const weights = [arms, ...EXPRESSIONS.map((name) => face[name] ?? 0)]
      const posed = position.map((value, i) =>
        morphs.reduce((sum, morph, m) => sum + morph[i] * weights[m], value),
      )
      for (const { elements: e } of rotations) {
        depth.fill(-Infinity)
        front.fill(-1)
        for (let i = 0; i < posed.length; i += 3) {
          const x = posed[i]
          const y = posed[i + 1] - 1.06
          const z = posed[i + 2]
          screen[i] = (e[0] * x + e[4] * y + e[8] * z) * scale + RASTER_SIZE / 2
          screen[i + 1] = (e[1] * x + e[5] * y + e[9] * z) * scale + RASTER_SIZE / 2
          screen[i + 2] = e[2] * x + e[6] * y + e[10] * z
        }
        for (let t = 0; t < visible.length; t++) drawTriangle(t)
        for (const t of front) if (t >= 0) visible[t] = 1
      }
    }
  }
  return visible

  function drawTriangle(t) {
    const a = index[t * 3] * 3
    const b = index[t * 3 + 1] * 3
    const c = index[t * 3 + 2] * 3
    const [ax, ay, bx, by, cx, cy] = [
      screen[a],
      screen[a + 1],
      screen[b],
      screen[b + 1],
      screen[c],
      screen[c + 1],
    ]
    const area = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax)
    if (!area) return
    const left = Math.max(0, Math.ceil(Math.min(ax, bx, cx)))
    const right = Math.min(RASTER_SIZE - 1, Math.floor(Math.max(ax, bx, cx)))
    const bottom = Math.max(0, Math.ceil(Math.min(ay, by, cy)))
    const top = Math.min(RASTER_SIZE - 1, Math.floor(Math.max(ay, by, cy)))
    for (let y = bottom; y <= top; y++) {
      for (let x = left; x <= right; x++) {
        const u = ((bx - x) * (cy - y) - (by - y) * (cx - x)) / area
        const v = ((cx - x) * (ay - y) - (cy - y) * (ax - x)) / area
        if (u < 0 || v < 0 || u + v > 1) continue
        const z = u * screen[a + 2] + v * screen[b + 2] + (1 - u - v) * screen[c + 2]
        const pixel = y * RASTER_SIZE + x
        if (z <= depth[pixel]) continue
        depth[pixel] = z
        front[pixel] = t
      }
    }
  }
}

/** 一度も映らない三角形を捨てる。輪郭の画素で穴が開かないよう、映る三角形と辺を共有するものは残す。 */
function cullHidden(model) {
  const visible = findVisible(model)
  const corner = (vertex) =>
    [0, 1, 2]
      .map((axis) => Math.round(model.position[vertex * 3 + axis] * 1e4))
      .concat(model.morphs.map((morph) => Math.round(morph[vertex * 3 + 1] * 1e4)))
      .join()
  const edges = (i) => {
    const corners = model.index.slice(i, i + 3).map(corner)
    return corners.map((from, side) => [from, corners[(side + 1) % 3]].sort().join('|'))
  }
  const touched = new Set()
  visible.forEach((seen, t) => {
    if (seen) edges(t * 3).forEach((edge) => touched.add(edge))
  })
  const index = []
  const kept = new Map()
  for (let i = 0; i < model.index.length; i += 3) {
    if (!visible[i / 3] && !edges(i).some((edge) => touched.has(edge))) continue
    for (const vertex of model.index.slice(i, i + 3)) {
      if (!kept.has(vertex)) kept.set(vertex, kept.size)
      index.push(kept.get(vertex))
    }
  }
  const pick = (values, size) =>
    [...kept.keys()].flatMap((vertex) => values.slice(vertex * size, (vertex + 1) * size))
  console.log(
    `三角形 ${model.index.length / 3} → ${index.length / 3}（実際に映るもの ${visible.reduce((a, b) => a + b, 0)}）、` +
      `頂点 ${model.position.length / 3} → ${kept.size}`,
  )
  return {
    position: pick(model.position, 3),
    normal: pick(model.normal, 3),
    uv: pick(model.uv, 2),
    index,
    morphs: model.morphs.map((morph) => pick(morph, 3)),
  }
}

/** 読み取り側は trehot-model.ts。並びと型を変えるときは両方を直す。 */
function serialize(model, texture) {
  const pad = (bytes) => Buffer.concat([bytes, Buffer.alloc(-bytes.length & 3)])
  const packed = (values) => {
    const scale = values.reduce((max, value) => Math.max(max, Math.abs(value)), 0) / 32767 || 1
    const head = Buffer.from(Float32Array.of(scale).buffer)
    const body = Buffer.from(Int16Array.from(values, (value) => Math.round(value / scale)).buffer)
    return pad(Buffer.concat([head, body]))
  }
  return Buffer.concat([
    Buffer.from(
      Uint32Array.of(model.position.length / 3, model.index.length, model.morphs.length).buffer,
    ),
    pad(Buffer.from(Uint16Array.from(model.index).buffer)),
    packed(model.position),
    packed(model.normal),
    packed(model.uv),
    ...model.morphs.map(packed),
    texture,
  ])
}

async function main() {
  const [source] = process.argv.slice(2)
  if (!source)
    throw new Error('使い方: node scripts/pack-trehot.mjs <サイト用に書き出したtrehot.glb>')
  const glb = readGlb(await readFile(source))
  const plain = serialize(cullHidden(mergeMeshes(glb)), glb.texture)

  const secret = crypto.getRandomValues(new Uint8Array(32))
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const key = await crypto.subtle.importKey('raw', secret, 'AES-GCM', false, ['encrypt'])
  const encrypted = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, plain)

  await writeFile(
    resolve(OUTPUT_DIR, 'trehot-model.bin'),
    Buffer.concat([iv, Buffer.from(encrypted)]),
  )
  await writeFile(
    resolve(OUTPUT_DIR, 'trehot-model-key.ts'),
    `// scripts/pack-trehot.mjs が trehot-model.bin と対で生成する。配信するJavaScriptに含まれるので秘密ではない。\n` +
      `export const modelKey = '${Buffer.from(secret).toString('base64')}'\n`,
  )
  console.log(`暗号化後 ${encrypted.byteLength + iv.length} バイト`)
}

await main()

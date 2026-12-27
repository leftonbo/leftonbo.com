import {
  DirectionalLight,
  Group,
  HemisphereLight,
  Mesh,
  MeshStandardMaterial,
  OrthographicCamera,
  Scene,
  WebGLRenderer,
} from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import type { TrehotPose } from './Trehot'

export type TrehotScene = Awaited<ReturnType<typeof createTrehotScene>>

export async function createTrehotScene(canvas: HTMLCanvasElement) {
  const container = canvas.parentElement
  if (!container) throw new Error('トレホットの表示領域がありません。')
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true })
  const loader = new GLTFLoader()
  const { scene: body } = await loader.loadAsync('/models/trehot.glb').catch((error: unknown) => {
    renderer.dispose()
    throw error
  })
  const scene = new Scene()
  const camera = new OrthographicCamera(-0.95, 0.95, 0.88, -0.88, 0.1, 10)
  camera.position.z = 4
  const light = new DirectionalLight(0xfff1dd, 1.85)
  light.position.set(-2, 3, 4)
  const pivot = new Group()
  body.position.y = -1.06
  pivot.add(body)
  scene.add(pivot, light, new HemisphereLight(0xfffaff, 0xffdada, 1.83))

  const meshes: Mesh[] = []
  body.traverse((node) => {
    if (node instanceof Mesh) meshes.push(node)
  })
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
  let frame = 0
  let pose: TrehotPose = 'look'
  let yaw = -0.2
  let pitch = 0
  let raise = 0
  let tilt = -0.07
  let targetYaw = yaw
  let targetPitch = pitch
  let lastTime = 0
  let lastTap = 0
  let hitTime = -Infinity
  let prestigeTime = -Infinity

  function draw(time: number) {
    const step = reduced.matches
      ? 1
      : 1 - Math.exp(-(time - lastTime) / (pose === 'dizzy' ? 165 : 75))
    lastTime = time
    let moving = false
    function approach(value: number, target: number) {
      if (step === 1 || Math.abs(target - value) < 0.001) return target
      moving = true
      return value + (target - value) * step
    }
    yaw = approach(yaw, targetYaw)
    pitch = approach(pitch, targetPitch)
    const celebrating = pose === 'prestige'
    const sincePrestige = reduced.matches ? Infinity : Math.max(0, time - prestigeTime)
    const surprised = celebrating && sincePrestige < 170
    const hop = celebrating && sincePrestige < 420 ? Math.sin((Math.PI * sincePrestige) / 420) : 0
    // 表情が変わらない連打中も、タップごとに左右交互に揺らして減衰させる。
    const elapsed = Math.max(0, time - hitTime)
    const reacting = !reduced.matches && pose === 'touch' && elapsed < 320
    const bounce = reacting ? Math.sin(elapsed / 41) * (1 - elapsed / 320) ** 3 : 0
    const swing = (lastTap % 2 ? -1 : 1) * bounce
    tilt = approach(tilt, pose === 'dizzy' ? 1.53 : celebrating ? 0.1 : -0.07)
    raise = approach(raise, pose === 'sparkle' || celebrating ? 1 : pose === 'touch' ? 0.22 : 0)
    pivot.rotation.set(pitch + 0.12 * bounce, yaw + 0.14 * swing, tilt + 0.29 * swing, 'YXZ')
    pivot.position.y =
      0.025 * raise - 0.12 * Math.max(0, pitch) - 0.17 * tilt ** 2 - 0.09 * bounce + 0.07 * hop
    pivot.scale.setScalar(1 - Math.abs(tilt) * 0.12 - 0.09 * bounce - 0.04 * hop)
    const arms = Math.min(1, Math.max(0, raise + 0.45 * bounce))
    const weights: Record<string, number> = {
      Rest: 1 - arms,
      Raise: arms,
      Hau: Number(pose === 'touch'),
      GuruGuru: Number(pose === 'dizzy'),
      Kirakira: Number(pose === 'sparkle'),
      Niko: Number(celebrating && !surprised),
      Mouth_OpenWide: celebrating ? (surprised ? 0.5 : 0.33) : 0,
    }
    for (const mesh of meshes) {
      if (!mesh.morphTargetInfluences) continue
      for (const [name, index] of Object.entries(mesh.morphTargetDictionary ?? {})) {
        mesh.morphTargetInfluences[index] = weights[name] ?? 0
      }
    }
    renderer.render(scene, camera)
    frame = moving || reacting || hop > 0 || surprised ? requestAnimationFrame(draw) : 0
  }

  function resize(width: number) {
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.setSize(width, Math.round((width * 760) / 820), false)
    if (!frame) draw(performance.now())
  }
  const observer = new ResizeObserver(() => resize(container.clientWidth))
  observer.observe(container)
  resize(container.clientWidth)

  return {
    update(next: TrehotPose, x: number, y: number, tapId: number) {
      const now = performance.now()
      if (next === 'touch' && tapId !== lastTap) hitTime = now
      lastTap = tapId
      if (next === 'prestige' && pose !== next) prestigeTime = now
      pose = next
      targetYaw = pose === 'dizzy' ? 0 : x * 0.025 - 0.2
      targetPitch = pose === 'dizzy' ? 0 : y * 0.02
      if (!frame) {
        lastTime = now
        frame = requestAnimationFrame(draw)
      }
    },
    dispose() {
      observer.disconnect()
      cancelAnimationFrame(frame)
      const materials = new Set<MeshStandardMaterial>()
      for (const mesh of meshes) {
        mesh.geometry.dispose()
        if (mesh.material instanceof MeshStandardMaterial) materials.add(mesh.material)
      }
      for (const material of materials) {
        material.map?.dispose()
        material.dispose()
      }
      renderer.dispose()
    },
  }
}

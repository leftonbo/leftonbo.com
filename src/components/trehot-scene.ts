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

  function draw(time: number) {
    const step = reduced.matches ? 1 : 1 - Math.exp(-(time - lastTime) / 75)
    lastTime = time
    let moving = false
    function approach(value: number, target: number) {
      if (step === 1 || Math.abs(target - value) < 0.001) return target
      moving = true
      return value + (target - value) * step
    }
    yaw = approach(yaw, targetYaw)
    pitch = approach(pitch, targetPitch)
    tilt = approach(tilt, pose === 'wave' ? 0.13 : pose === 'bow' ? 0 : -0.07)
    raise = approach(raise, pose === 'wave' ? 1 : pose === 'sparkle' ? 0.42 : 0)
    pivot.rotation.set(pitch, yaw, tilt, 'YXZ')
    pivot.position.y = 0.025 * raise - 0.12 * Math.max(0, pitch)
    const weights: Record<string, number> = {
      Rest: 1 - raise,
      Raise: raise,
      Niko: Number(pose === 'wave'),
      Close: Number(pose === 'bow'),
      Kirakira: Number(pose === 'sparkle'),
      'vrc.v_aa': pose === 'bow' ? 0 : pose === 'wave' ? 0.85 : 0.5,
    }
    for (const mesh of meshes) {
      if (!mesh.morphTargetInfluences) continue
      for (const [name, index] of Object.entries(mesh.morphTargetDictionary ?? {})) {
        mesh.morphTargetInfluences[index] = weights[name] ?? 0
      }
    }
    renderer.render(scene, camera)
    frame = moving ? requestAnimationFrame(draw) : 0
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
    update(next: TrehotPose, x: number, y: number) {
      pose = next
      targetYaw = pose === 'bow' ? 0 : x * 0.025 - 0.2
      targetPitch = pose === 'bow' ? 0.43 : y * 0.02
      if (!frame) {
        lastTime = performance.now()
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

import {
  Box3,
  Color,
  DirectionalLight,
  HemisphereLight,
  type Object3D,
  PerspectiveCamera,
  RenderTarget,
  Scene,
  SRGBColorSpace,
  type Texture,
  Vector3,
  WebGPUCoordinateSystem,
} from "three"
import type { WebGPURenderer } from "three/webgpu"

export type TileSubject = {
  id: string
  model: () => Object3D
  bounds?: Box3
  seenFrom?: Vector3
}

type TileDrawing = {
  renderer: WebGPURenderer
  surroundings: Texture | null
  subjects: readonly TileSubject[]
  pixels: number
  backdrop: string
  room?: number
  onDrawn: (id: string, image: string) => void
}

const BYTES_PER_PIXEL = 4

const IMAGE_FORMAT = "image/webp"

const IMAGE_QUALITY = 0.85

const SAMPLES_NO_OTHER_TARGET_HAS = 4

const FIELD_OF_VIEW = 30

const SEEN_FROM = new Vector3(1, 0.8, 1.3).normalize()

const ROOMY = 1.08

const NEAR_SHARE = 0.01

const FAR_SHARE = 3

const bounds = new Box3()

const middle = new Vector3()

const spread = new Vector3()

const queue = { last: Promise.resolve() }

export function drawTiles(drawing: TileDrawing) {
  const drawn = queue.last.then(() => drawOnSheet(drawing))
  queue.last = drawn.catch(() => {})
  return drawn
}

async function drawOnSheet({
  renderer,
  surroundings,
  subjects,
  pixels: side,
  backdrop,
  room = ROOMY,
  onDrawn,
}: TileDrawing) {
  const sheet = new RenderTarget(side, side, {
    colorSpace: SRGBColorSpace,
    samples: SAMPLES_NO_OTHER_TARGET_HAS,
  })
  const scene = litScene(surroundings, backdrop)
  const camera = new PerspectiveCamera(FIELD_OF_VIEW, 1)
  const topRowFirst = renderer.coordinateSystem === WebGPUCoordinateSystem
  for (const { id, model: modelFor, bounds: framed, seenFrom } of subjects) {
    const model = modelFor()
    scene.add(model)
    frame(camera, framed ?? bounds.setFromObject(model), seenFrom ?? SEEN_FROM, room)
    await drawingInto(sheet, renderer, () => renderer.compileAsync(scene, camera))
    drawingInto(sheet, renderer, () => renderer.render(scene, camera))
    const pixels = await renderer.readRenderTargetPixelsAsync(sheet, 0, 0, side, side)
    scene.remove(model)
    onDrawn(id, imageOf(new Uint8ClampedArray(pixels.buffer as ArrayBuffer), side, topRowFirst))
  }
  sheet.dispose()
}

function drawingInto<Result>(sheet: RenderTarget, renderer: WebGPURenderer, act: () => Result) {
  const before = renderer.getRenderTarget()
  renderer.setRenderTarget(sheet)
  const result = act()
  renderer.setRenderTarget(before)
  return result
}

function frame(camera: PerspectiveCamera, box: Box3, seenFrom: Vector3, room: number) {
  box.getCenter(middle)
  const radius = box.getSize(spread).length() / 2
  const distance = (radius / Math.sin((camera.fov * Math.PI) / 360)) * room
  camera.position.copy(middle).addScaledVector(seenFrom, distance)
  camera.near = distance * NEAR_SHARE
  camera.far = distance * FAR_SHARE
  camera.lookAt(middle)
  camera.updateProjectionMatrix()
  camera.updateMatrixWorld()
}

function litScene(surroundings: Texture | null, backdrop: string) {
  const scene = new Scene()
  scene.background = new Color(backdrop)
  scene.environment = surroundings
  const key = new DirectionalLight("#ffffff", 2.5)
  key.position.set(-3, 5, 6)
  scene.add(key, new HemisphereLight("#ffffff", "#8a8a8a", 2))
  return scene
}

function imageOf(pixels: Uint8ClampedArray, side: number, topRowFirst: boolean) {
  const canvas = document.createElement("canvas")
  canvas.width = side
  canvas.height = side
  const drawing = canvas.getContext("2d")
  if (!drawing) return ""
  const image = drawing.createImageData(side, side)
  const lineBytes = side * BYTES_PER_PIXEL
  for (let line = 0; line < side; line += 1) {
    const row = topRowFirst ? line : side - 1 - line
    image.data.set(pixels.subarray(row * lineBytes, (row + 1) * lineBytes), line * lineBytes)
  }
  drawing.putImageData(image, 0, 0)
  return canvas.toDataURL(IMAGE_FORMAT, IMAGE_QUALITY)
}

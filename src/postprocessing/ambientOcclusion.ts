import { ao } from "three/addons/tsl/display/GTAONode.js"
import {
  clamp,
  getViewPosition,
  mrt,
  normalView,
  pass,
  screenSize,
  uniform,
  uv,
  vec3,
  vec4,
} from "three/tsl"
import type { Node, PerspectiveCamera, Scene, UniformNode } from "three/webgpu"
import type { Keep } from "./disposables"
import { blurOcclusion } from "./occlusionBlur"

export type AmbientOcclusionSettings = {
  radius: number
  minPixels: number
  maxPixels: number
  thickness: number
  scale: number
  samples: number
  resolutionScale: number
  blurSpread: number
  blurEdge: number
}

const SINGLE_SAMPLE = { samples: 0 }

const UP = vec3(0, 1, 0)

const HALF = 0.5

export function createAmbientOcclusion(
  scene: Scene,
  camera: PerspectiveCamera,
  reversedDepth: boolean,
  keep: Keep,
) {
  const solidPass = keep(pass(scene, camera, SINGLE_SAMPLE))
  solidPass.transparent = false
  solidPass.setMRT(mrt({ output: normalView }))
  const depth = solidPass.getTextureNode("depth")
  const normal = solidPass.getTextureNode()

  const occlusion = keep(ao(depth, normal, camera))
  const radius = uniform(1)
  const minPixels = uniform(1)
  const maxPixels = uniform(1)
  const metersPerPixel = metersPerPixelAt(depth.sample(uv()).r, camera)
  occlusion.radius = clamp(
    radius,
    metersPerPixel.mul(minPixels),
    metersPerPixel.mul(maxPixels),
  ) as unknown as UniformNode<"float", number>

  const blur = blurOcclusion({
    occlusion: occlusion.getTextureNode(),
    depth,
    normal,
    camera,
    reversedDepth,
  })

  const tune = (settings: AmbientOcclusionSettings) => {
    radius.value = settings.radius
    minPixels.value = settings.minPixels
    maxPixels.value = settings.maxPixels
    occlusion.thickness.value = settings.thickness
    occlusion.scale.value = settings.scale
    occlusion.samples.value = settings.samples
    occlusion.resolutionScale = settings.resolutionScale
    blur.spread.value = settings.blurSpread
    blur.edge.value = settings.blurEdge
  }

  return { texture: keep(blur.texture), tune }
}

function metersPerPixelAt(depth: Node<"float">, camera: PerspectiveCamera) {
  const projection = uniform(camera.projectionMatrix)
  const toView = uniform(camera.projectionMatrixInverse)
  const distance = getViewPosition(uv(), depth, toView).z.negate()
  const pixelsPerMeterAtOneMeter = projection.mul(vec4(UP, 0)).y.mul(screenSize.y).mul(HALF)
  return distance.div(pixelsPerMeterAtOneMeter)
}

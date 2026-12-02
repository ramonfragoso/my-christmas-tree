import { ao } from "three/addons/tsl/display/GTAONode.js"
import { bloom } from "three/addons/tsl/display/BloomNode.js"
import { builtinAOContext, mrt, normalView, pass, screenUV, vec4 } from "three/tsl"
import {
  type PerspectiveCamera,
  RenderPipeline,
  type Scene,
  type WebGPURenderer,
} from "three/webgpu"

export type Effects = { bloom: boolean; ambientOcclusion: boolean }

export type PostProcessing = ReturnType<typeof createPostProcessing>

export type BloomSettings = {
  strength: number
  radius: number
  threshold: number
  smoothWidth: number
}

export type AmbientOcclusionSettings = {
  radius: number
  thickness: number
  distanceExponent: number
  distanceFallOff: number
  scale: number
  samples: number
  resolutionScale: number
}

type Disposable = { dispose(): void }

const SINGLE_SAMPLE = { samples: 0 }

export function createPostProcessing(
  renderer: WebGPURenderer,
  scene: Scene,
  camera: PerspectiveCamera,
  effects: Effects,
) {
  const owned: Disposable[] = []
  const keep = <T extends Disposable>(node: T) => {
    owned.push(node)
    return node
  }

  const scenePass = keep(pass(scene, camera))
  const occlusion = effects.ambientOcclusion ? keep(ambientOcclusionOf(scene, camera, keep)) : null
  if (occlusion) {
    scenePass.contextNode = builtinAOContext(occlusion.getTextureNode().sample(screenUV).r)
  }
  const sceneColor = scenePass.getTextureNode("output")
  const glow = effects.bloom ? keep(bloom(sceneColor)) : null
  const color = glow ? sceneColor.rgb.add(glow.rgb) : sceneColor.rgb

  const renderPipeline = keep(new RenderPipeline(renderer, vec4(color, sceneColor.a)))

  const tune = (bloomSettings: BloomSettings, occlusionSettings: AmbientOcclusionSettings) => {
    if (glow) {
      glow.strength.value = bloomSettings.strength
      glow.radius.value = bloomSettings.radius
      glow.threshold.value = bloomSettings.threshold
      glow.smoothWidth.value = bloomSettings.smoothWidth
    }
    if (occlusion) {
      occlusion.radius.value = occlusionSettings.radius
      occlusion.thickness.value = occlusionSettings.thickness
      occlusion.distanceExponent.value = occlusionSettings.distanceExponent
      occlusion.distanceFallOff.value = occlusionSettings.distanceFallOff
      occlusion.scale.value = occlusionSettings.scale
      occlusion.samples.value = occlusionSettings.samples
      occlusion.resolutionScale = occlusionSettings.resolutionScale
    }
  }

  const dispose = () => owned.forEach((node) => node.dispose())

  return { renderPipeline, tune, dispose }
}

function ambientOcclusionOf(
  scene: Scene,
  camera: PerspectiveCamera,
  keep: <T extends Disposable>(node: T) => T,
) {
  const normalPass = keep(pass(scene, camera, SINGLE_SAMPLE))
  normalPass.setMRT(mrt({ output: normalView }))
  return ao(normalPass.getTextureNode("depth"), normalPass.getTextureNode(), camera)
}

import { bloom } from "three/addons/tsl/display/BloomNode.js"
import { builtinAOContext, pass, screenUV, vec4 } from "three/tsl"
import {
  type PerspectiveCamera,
  RenderPipeline,
  type Scene,
  type WebGPURenderer,
} from "three/webgpu"
import { type AmbientOcclusionSettings, createAmbientOcclusion } from "./ambientOcclusion"
import type { Disposable, Keep } from "./disposables"

export type Effects = { bloom: boolean; ambientOcclusion: boolean }

export type PostProcessing = ReturnType<typeof createPostProcessing>

export type BloomSettings = {
  strength: number
  radius: number
  threshold: number
  smoothWidth: number
}

export function createPostProcessing(
  renderer: WebGPURenderer,
  scene: Scene,
  camera: PerspectiveCamera,
  effects: Effects,
) {
  const owned: Disposable[] = []
  const keep: Keep = (node) => {
    owned.push(node)
    return node
  }

  const scenePass = keep(pass(scene, camera))
  const occlusion = effects.ambientOcclusion
    ? createAmbientOcclusion(scene, camera, renderer.reversedDepthBuffer, keep)
    : null
  if (occlusion) {
    scenePass.contextNode = builtinAOContext(occlusion.texture.sample(screenUV).r)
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
    occlusion?.tune(occlusionSettings)
  }

  const dispose = () => owned.forEach((node) => node.dispose())

  return { renderPipeline, tune, dispose }
}

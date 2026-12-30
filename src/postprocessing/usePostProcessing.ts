import { useThree } from "@react-three/fiber"
import { useEffect, useMemo } from "react"
import type { PerspectiveCamera, WebGPURenderer } from "three/webgpu"
import { useAffordable } from "@/touch/useAffordable"
import { createPostProcessing } from "./postProcessing"
import { useAmbientOcclusionTuning } from "./useAmbientOcclusionTuning"
import { useBloomTuning } from "./useBloomTuning"

export function usePostProcessing() {
  const renderer = useThree((state) => state.gl) as unknown as WebGPURenderer
  const scene = useThree((state) => state.scene)
  const camera = useThree((state) => state.camera) as PerspectiveCamera
  const bloomTuning = useBloomTuning()
  const occlusionTuning = useAmbientOcclusionTuning()
  const { softShading, glow } = useAffordable()
  const bloomEnabled = bloomTuning.enabled && glow
  const occlusionEnabled = occlusionTuning.enabled && softShading

  const postProcessing = useMemo(
    () =>
      bloomEnabled || occlusionEnabled
        ? createPostProcessing(renderer, scene, camera, {
            bloom: bloomEnabled,
            ambientOcclusion: occlusionEnabled,
          })
        : null,
    [renderer, scene, camera, bloomEnabled, occlusionEnabled],
  )

  useEffect(() => postProcessing?.dispose, [postProcessing])

  useEffect(() => postProcessing?.tune(bloomTuning, occlusionTuning))

  return postProcessing
}

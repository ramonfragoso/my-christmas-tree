import { useThree } from "@react-three/fiber"
import { useEffect } from "react"
import { refreshMaterials } from "./refreshMaterials"
import {
  OUTPUT_COLOR_SPACES,
  type OutputColorSpaceName,
  TONE_MAPPINGS,
  type ToneMappingName,
  useRenderColorTuning,
} from "./useRenderColorTuning"

export function RenderColor() {
  const { outputColorSpace, toneMapping, exposure } = useRenderColorTuning()
  const renderer = useThree((state) => state.gl)
  const scene = useThree((state) => state.scene)

  useEffect(() => {
    const colorSpace = OUTPUT_COLOR_SPACES[outputColorSpace as OutputColorSpaceName]
    const mapping = TONE_MAPPINGS[toneMapping as ToneMappingName]
    if (renderer.outputColorSpace === colorSpace && renderer.toneMapping === mapping) return
    renderer.outputColorSpace = colorSpace
    renderer.toneMapping = mapping
    refreshMaterials(scene)
  }, [renderer, scene, outputColorSpace, toneMapping])

  useEffect(() => {
    renderer.toneMappingExposure = exposure
  }, [renderer, exposure])

  return null
}

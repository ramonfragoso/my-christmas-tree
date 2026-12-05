import { folder } from "leva"
import {
  ACESFilmicToneMapping,
  AgXToneMapping,
  CineonToneMapping,
  LinearSRGBColorSpace,
  LinearToneMapping,
  NeutralToneMapping,
  NoToneMapping,
  ReinhardToneMapping,
  SRGBColorSpace,
} from "three"
import { slider } from "@/debug/slider"
import { useTuningControls } from "@/tuning/useTuningControls"

export const OUTPUT_COLOR_SPACES = {
  SRGBColorSpace,
  LinearSRGBColorSpace,
}

export const TONE_MAPPINGS = {
  None: NoToneMapping,
  Linear: LinearToneMapping,
  Reinhard: ReinhardToneMapping,
  Cineon: CineonToneMapping,
  ACESFilmic: ACESFilmicToneMapping,
  AgX: AgXToneMapping,
  Neutral: NeutralToneMapping,
}

export type OutputColorSpaceName = keyof typeof OUTPUT_COLOR_SPACES

export type ToneMappingName = keyof typeof TONE_MAPPINGS

export function useRenderColorTuning() {
  return useTuningControls(
    "Render",
    {
      Color: folder(
        {
          outputColorSpace: {
            value: "SRGBColorSpace" as OutputColorSpaceName,
            options: Object.keys(OUTPUT_COLOR_SPACES),
          },
          toneMapping: {
            value: "ACESFilmic" as ToneMappingName,
            options: Object.keys(TONE_MAPPINGS),
            hint: "R3F's default. WebGPU applies it to the whole frame in one output pass",
          },
          exposure: slider(1, 0, 4, 0.01, "renderer.toneMappingExposure"),
        },
        { collapsed: true },
      ),
    },
    { collapsed: true },
  )
}

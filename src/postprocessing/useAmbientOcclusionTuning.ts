import { slider } from "@/debug/slider"
import { useTuningControls } from "@/tuning/useTuningControls"

export function useAmbientOcclusionTuning() {
  return useTuningControls(
    "Ambient Occlusion",
    {
      enabled: false,
      radius: slider(0.25, 0.01, 2, 0.01, "How far around a pixel occluders count, in meters"),
      thickness: slider(1, 0.01, 4, 0.01, "Depth an occluder is assumed to have, in meters"),
      distanceExponent: slider(1, 1, 4, 0.01, "Above 1 favors occluders close to the pixel"),
      distanceFallOff: slider(1, 0, 1, 0.01, "How occlusion fades toward the radius"),
      scale: slider(1, 0, 4, 0.01, "Darkens the occlusion (an exponent)"),
      samples: slider(16, 4, 32, 1, "More samples, less noise, more GPU time"),
      resolutionScale: slider(1, 0.25, 1, 0.05, "Share of the screen size it renders at"),
    },
    { collapsed: true },
  )
}

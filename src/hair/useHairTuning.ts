import { slider } from "@/debug/slider"
import { useTuningControls } from "@/tuning/useTuningControls"

export function useHairTuning() {
  return useTuningControls(
    "Hair",
    {
      strandContrast: slider(
        0.55,
        0,
        1.5,
        0.01,
        "How much lighter and darker single strands are than the hair's color",
      ),
      shine: slider(0.22, 0, 1, 0.01, "Brightness of the band of light across the strands"),
      shineSharpness: slider(28, 1, 120, 1, "Higher makes that band narrower"),
      roughness: slider(0.6, 0, 1, 0.01, "Lower reflects the lights more clearly"),
      shade: slider(0.85, 0, 1, 0.01, "Depth of the baked shade between strands and braids"),
      stubble: slider(0.72, 0, 1, 0.01, "How densely shaved sides and scalps cover the skin"),
    },
    { collapsed: true },
  )
}

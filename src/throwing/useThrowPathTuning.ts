import { slider } from "@/debug/slider"
import { useTuningControls } from "@/tuning/useTuningControls"

export function useThrowPathTuning() {
  return useTuningControls(
    "Throw Path",
    {
      glowColor: "#0090ff",
      coreColor: "#b8f4ff",
      opacity: slider(0.9, 0.1, 1, 0.01, "How solid the arc and the landing ring are"),
      width: slider(14, 2, 40, 0.5, "Width of the arc with its glow, in thousandths of the screen"),
      dashLength: slider(0.32, 0.05, 1.5, 0.01, "Meters of each dash"),
      gapLength: slider(0.16, 0, 1, 0.01, "Meters between dashes"),
      flowSpeed: slider(1.5, 0, 8, 0.1, "Meters per second the dashes run toward the landing"),
    },
    { collapsed: true },
  )
}

import { slider } from "@/debug/slider"
import { useTuningControls } from "@/tuning/useTuningControls"

export function useOrbsTuning() {
  return useTuningControls(
    "Orbs",
    { size: slider(0.1, 0.01, 1, 0.01, "Radius of every Orb, placed or previewed, in meters") },
    { collapsed: true },
  )
}

import { slider } from "@/debug/slider"
import { useTuningControls } from "@/tuning/useTuningControls"

export function useFireTuning() {
  return useTuningControls(
    "Fire",
    {
      emissive: "#580000",
      emissiveIntensity: slider(4.9, 0, 10, 0.1, "How bright the flames in the fireplace glow"),
    },
    { collapsed: true },
  )
}

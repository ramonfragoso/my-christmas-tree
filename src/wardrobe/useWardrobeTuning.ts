import { slider } from "@/debug/slider"
import { useTuningControls } from "@/tuning/useTuningControls"

export function useWardrobeTuning() {
  return useTuningControls(
    "Wardrobe",
    {
      reach: slider(1.2, 0.3, 3, 0.05, "Meters from its box at which a Wardrobe can be opened"),
      shotTime: slider(0.22, 0.02, 1.5, 0.01, "Seconds the camera takes to frame the Player"),
      turnRate: slider(3.5, 0.5, 10, 0.1, "Radians per second the right stick turns the Player"),
      shotFov: slider(38, 20, 80, 1, "Field of view while dressing"),
      headDistance: slider(2.5, 0.6, 5, 0.05, "Camera distance on the Hair, Face and Skin tabs"),
      headLift: slider(0.1, -1, 1, 0.01, "Camera height against its usual look height"),
      bodyDistance: slider(3.3, 1, 8, 0.05, "Camera distance on the Body and Shoes tabs"),
      bodyLift: slider(-0.52, -1.4, 1, 0.01, "Camera height against its usual look height"),
    },
    { collapsed: true },
  )
}

export type WardrobeTuning = ReturnType<typeof useWardrobeTuning>

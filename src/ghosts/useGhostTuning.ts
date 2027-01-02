import { slider } from "@/debug/slider"
import { useTuningControls } from "@/tuning/useTuningControls"

export function useGhostTuning() {
  return useTuningControls(
    "Ghost",
    {
      shown: slider(0.55, 0.1, 1, 0.01, "Share of a Ghost's pixels that are drawn"),
      shownNearby: slider(0.14, 0, 1, 0.01, "The same while the Ghost overlaps the Player"),
      clearDistance: slider(
        2.5,
        0.2,
        10,
        0.1,
        "Meters from the Player at which a Ghost is fully shown again",
      ),
      nameSize: slider(0.045, 0.01, 0.15, 0.001, "Height of the name per meter from the camera"),
    },
    { collapsed: true },
  )
}

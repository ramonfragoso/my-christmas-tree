import { slider } from "@/debug/slider"
import { useTuningControls } from "@/tuning/useTuningControls"

export function useTrunkTuning() {
  return useTuningControls(
    "Trunk",
    {
      scale: slider(
        0.4,
        0.05,
        2,
        0.01,
        "Size of the Trunk on every axis at once; 1 is its size next to the Player in Blender",
      ),
    },
    { collapsed: true },
  )
}

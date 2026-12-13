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
      columnFrom: slider(
        0.33,
        0,
        0.9,
        0.01,
        "Share of the Trunk's height where the roots end; the collider goes straight down to the Floor from there, so the roots have none",
      ),
      columnWidth: slider(
        1.25,
        1,
        2,
        0.01,
        "How much wider than the Trunk's own outline its collider is, so the Player does not sink into where the Trunk flares toward the roots",
      ),
    },
    { collapsed: true },
  )
}

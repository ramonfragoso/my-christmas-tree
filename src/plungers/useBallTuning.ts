import { slider } from "@/debug/slider"
import { useTuningControls } from "@/tuning/useTuningControls"

export function useBallTuning() {
  return useTuningControls(
    "Ball",
    {
      radius: slider(
        0.3,
        0.05,
        1.5,
        0.01,
        "Radius in meters of every Ball; the Rope stays tied to its surface whatever the size",
      ),
    },
    { collapsed: true },
  )
}

export type BallTuning = ReturnType<typeof useBallTuning>

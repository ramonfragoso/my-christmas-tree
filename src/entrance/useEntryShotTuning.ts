import { slider } from "@/debug/slider"
import { useTuningControls } from "@/tuning/useTuningControls"

export function useEntryShotTuning() {
  return useTuningControls(
    "Entry Shot",
    {
      turnTime: slider(
        2,
        0.1,
        8,
        0.1,
        "Seconds to move over the shoulder, widen the view and look up to the Star",
      ),
      holdTime: slider(3, 0, 15, 0.1, "Seconds the view stays on the Star"),
      returnTime: slider(2, 0.1, 8, 0.1, "Seconds back to the Follow Camera"),
      shotFov: slider(85, 40, 120, 1, "Field of view in degrees while looking at the Tree"),
    },
    { collapsed: true },
  )
}

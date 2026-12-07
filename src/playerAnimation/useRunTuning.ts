import { slider } from "@/debug/slider"
import { useTuningControls } from "@/tuning/useTuningControls"

export function useRunTuning() {
  return useTuningControls(
    "Run",
    {
      cycleSpeed: slider(
        4.2,
        0.5,
        15,
        0.1,
        "Meters per second at which the run plays at its authored speed (one stride in 0.6 seconds); faster walking plays it faster so the feet keep up with the ground",
      ),
      maxPlaybackRate: slider(
        2.4,
        1,
        4,
        0.1,
        "Most the run is sped up, so the legs never blur at full Walk speed",
      ),
      blendTime: slider(
        0.1,
        0.01,
        0.5,
        0.01,
        "Seconds to settle from the standing pose into the run and back, about two thirds of the way",
      ),
      minSpeed: slider(
        0.5,
        0.05,
        3,
        0.05,
        "Meters per second under which the Player Model stands instead of running",
      ),
    },
    { collapsed: true },
  )
}

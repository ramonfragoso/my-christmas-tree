import { slider } from "@/debug/slider"
import { useTuningControls } from "@/tuning/useTuningControls"

export function useEntranceTuning() {
  return useTuningControls(
    "Entrance",
    {
      reach: slider(3, 0.5, 8, 0.1, "Meters from the middle of the Double Door to open it"),
      openTime: slider(1, 0.1, 4, 0.05, "Seconds the Double Door takes to swing open"),
      slamDepth: slider(
        1.2,
        0.3,
        4,
        0.1,
        "Meters past the doorway where the Double Door slams shut",
      ),
      slamTime: slider(0.25, 0.05, 1, 0.01, "Seconds the Double Door takes to slam shut"),
    },
    { collapsed: true },
  )
}

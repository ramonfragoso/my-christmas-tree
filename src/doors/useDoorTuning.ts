import { slider } from "@/debug/slider"
import { useTuningControls } from "@/tuning/useTuningControls"
import { FULLY_OPEN } from "./doubleDoor"

export function useDoorTuning() {
  return useTuningControls(
    "Double Door",
    {
      opening: slider(
        0,
        0,
        FULLY_OPEN,
        1,
        "How far the Double Door stands open, in percent: 0 is closed, 100 has both panels turned 135° into the Room",
      ),
    },
    { collapsed: true },
  )
}

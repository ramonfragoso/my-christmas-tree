import { useMemo } from "react"
import { slider } from "@/debug/slider"
import { useJumpTuning } from "@/jump/useJumpTuning"
import { useTuningControls } from "@/tuning/useTuningControls"
import type { LandingRange } from "./landingStrength"

export function useLandingTuning() {
  const { maxJumpHeight } = useJumpTuning()
  const { smallestDrop, fullDrop } = useTuningControls(
    "Landing",
    {
      smallestDrop: slider(
        0.3,
        0,
        2,
        0.01,
        "Meters of drop under which touching down raises no dust and makes no sound",
      ),
      fullDrop: slider(
        1,
        0.2,
        3,
        0.05,
        "Drop that gives the full dust and the loudest sound, times Jump maxJumpHeight; falling further adds nothing",
      ),
    },
    { collapsed: true },
  )
  return useMemo<LandingRange>(
    () => ({ smallestDrop, fullDrop: fullDrop * maxJumpHeight }),
    [smallestDrop, fullDrop, maxJumpHeight],
  )
}

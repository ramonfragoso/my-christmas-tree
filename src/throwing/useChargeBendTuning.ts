import { slider } from "@/debug/slider"
import { useTuningControls } from "@/tuning/useTuningControls"

export function useChargeBendTuning() {
  return useTuningControls(
    "Charge Bend",
    {
      fullBend: slider(
        60,
        0,
        120,
        1,
        "Degrees the body arcs backward at a full Charge; it grows in a straight line with the Charge",
      ),
      fullStretch: slider(
        1.25,
        1,
        2,
        0.01,
        "Body length at a full Charge, as a multiple of its own; it grows in a straight line with the Charge",
      ),
      legsShare: slider(
        0.4,
        0,
        1,
        0.01,
        "Share of the bend taken at the ankles while standing; the spine takes the rest, and only that rest shows while walking or in the air",
      ),
    },
    { collapsed: true },
  )
}

export type ChargeBendTuning = ReturnType<typeof useChargeBendTuning>

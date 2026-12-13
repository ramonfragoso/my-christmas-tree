import { slider } from "@/debug/slider"
import { useTuningControls } from "@/tuning/useTuningControls"

export function useLedgeTuning() {
  return useTuningControls(
    "Ledges",
    {
      ledgeGrab: true,
      ledgeAssist: true,
      ledgeAssistHeight: slider(
        0.5,
        0.05,
        1.5,
        0.01,
        "Highest ledge top above the feet, in meters, that Ledge Assist lifts the Player onto",
      ),
      ledgeGrabLow: slider(
        1,
        0.3,
        2.5,
        0.01,
        "Lowest ledge top above the feet, in meters, that a Ledge Grab catches",
      ),
      ledgeGrabHigh: slider(
        1.9,
        0.5,
        3,
        0.01,
        "Highest ledge top above the feet, in meters, that a Ledge Grab catches",
      ),
      hangHeight: slider(
        1.5,
        0.5,
        2.5,
        0.01,
        "Height of the ledge top above the feet while hanging, in meters",
      ),
      hangClearance: slider(
        0.4,
        0,
        2,
        0.01,
        "Least air under the feet while hanging, in meters; a ledge closer to the ground than this is not grabbed",
      ),
      ledgeReach: slider(
        0.3,
        0.05,
        1,
        0.01,
        "Meters past the Player's body the ledge rays look ahead",
      ),
      ledgeAngle: slider(
        45,
        0,
        180,
        1,
        "Width in degrees of the area in front of the Player where the ledge rays look",
      ),
      regrabDelay: slider(
        0.25,
        0,
        1,
        0.01,
        "Seconds after letting go of a ledge before a Ledge Grab can catch again",
      ),
    },
    { collapsed: true },
  )
}

export type LedgeTuning = ReturnType<typeof useLedgeTuning>

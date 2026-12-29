import { slider } from "@/debug/slider"
import { useTuningControls } from "@/tuning/useTuningControls"

export function useToppleTuning() {
  return useTuningControls(
    "Topple",
    {
      delay: slider(
        0.6,
        0,
        3,
        0.05,
        "Seconds between the Condition being met and the group starting to fall, the shudder included",
      ),
      shudder: slider(
        0.3,
        0,
        2,
        0.05,
        "Seconds of shaking at the end of the delay, just before the fall",
      ),
      shudderSize: slider(0.04, 0, 0.3, 0.005, "Meters the group shakes by while it shudders"),
      pushSpeed: slider(
        6,
        0,
        60,
        0.5,
        "Degrees per second the group starts falling with, so a tower balanced on its Hinge still tips",
      ),
      gravityScale: slider(
        1,
        0.1,
        5,
        0.05,
        "Times real gravity for the fall; above 1 a tall group falls faster than a real one would",
      ),
      bounceKeep: slider(
        0.25,
        0,
        0.8,
        0.01,
        "Share of its turning speed the group keeps when it lands and bounces back up",
      ),
      restAngle: slider(
        0.3,
        0.05,
        5,
        0.05,
        "Degrees: once a bounce would lift the group less than this, it settles",
      ),
      shake: slider(0.25, 0, 1, 0.01, "Meters the Follow Camera shakes by at the first landing"),
      shakeTime: slider(0.6, 0.1, 2, 0.05, "Seconds the camera shake lasts"),
      shakeReach: slider(
        80,
        5,
        300,
        1,
        "Meters from the landing at which the camera shake has faded out",
      ),
    },
    { collapsed: true },
  )
}

export type ToppleTuning = ReturnType<typeof useToppleTuning>

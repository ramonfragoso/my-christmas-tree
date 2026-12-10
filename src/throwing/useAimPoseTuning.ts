import { slider } from "@/debug/slider"
import { useTuningControls } from "@/tuning/useTuningControls"

export function useAimPoseTuning() {
  return useTuningControls(
    "Aim Pose",
    {
      aimFacingTime: slider(
        0.08,
        0.01,
        0.5,
        0.01,
        "Seconds the Player Model takes to turn to where the Follow Camera looks while aiming during a Carry, about two thirds of the way",
      ),
      aimPoseTime: slider(
        0.1,
        0,
        0.5,
        0.01,
        "Seconds to settle into the Aim Pose, and back out of it or out of a cancelled Charge Bend, about two thirds of the way; 0 snaps",
      ),
    },
    { collapsed: true },
  )
}

export type AimPoseTuning = ReturnType<typeof useAimPoseTuning>

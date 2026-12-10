import { slider } from "@/debug/slider"
import { useTuningControls } from "@/tuning/useTuningControls"

export function useThrowWhipTuning() {
  return useTuningControls(
    "Throw Whip",
    {
      snapTime: slider(
        0.05,
        0.01,
        0.4,
        0.005,
        "Seconds the snap takes from the Aim Pose to the forward pose; a Charge Bend adds its own way back at the same pace",
      ),
      letGoAt: slider(
        0.35,
        0,
        1,
        0.01,
        "Where in the snap the hands let go of the Ball: 0 at the Aim Pose, 1 at the forward pose",
      ),
      extraReach: slider(
        0.3,
        0,
        1,
        0.01,
        "How far past the forward pose a full Charge whips, as a share of that pose",
      ),
      wobbleSpeed: slider(3.5, 0.5, 10, 0.1, "Swings per second of the wobble after the snap"),
      wobbleDecay: slider(
        0.15,
        0.02,
        1,
        0.01,
        "Seconds the wobble takes to die down by about two thirds; longer shows more swings",
      ),
      wobbleAmount: slider(
        0.6,
        0,
        1,
        0.01,
        "Share of the forward reach that swings back and forth; 0 only eases upright",
      ),
      snapStretch: slider(
        0.2,
        0,
        1,
        0.01,
        "How much longer the body gets halfway through the snap, as a share of its length",
      ),
      endSquash: slider(
        0.15,
        0,
        0.6,
        0.01,
        "How much shorter the body gets at the forward end of the snap; it swings back with the wobble",
      ),
    },
    { collapsed: true },
  )
}

export type ThrowWhipTuning = ReturnType<typeof useThrowWhipTuning>

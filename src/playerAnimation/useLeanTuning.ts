import { folder } from "leva"
import { slider } from "@/debug/slider"
import { useTuningControls } from "@/tuning/useTuningControls"

export function useLeanTuning() {
  return useTuningControls(
    "Lean",
    {
      leanPerAcceleration: slider(
        0.8,
        0,
        4,
        0.05,
        "Degrees the body leans into a turn per m/s² of sideways pull (speed × how fast the Player Model turns)",
      ),
      maxLean: slider(22, 0, 60, 1, "Most degrees the body leans into a turn"),
      forwardLeanPerAcceleration: slider(
        0.15,
        0,
        2,
        0.01,
        "Degrees the body leans forward per m/s² of speeding up, and back when slowing down",
      ),
      maxForwardLean: slider(12, 0, 45, 1, "Most degrees the body leans forward or back"),
      leanTime: slider(
        0.12,
        0,
        1,
        0.01,
        "Seconds the lean takes to follow the turn, about two thirds of the way; 0 snaps",
      ),
      hipsShare: slider(
        0.5,
        0,
        1,
        0.05,
        "Part of the lean taken by the hips, which tilts the legs too; the rest curves the spine",
      ),
      headUpright: slider(
        0.4,
        0,
        1,
        0.05,
        "How much the head turns back toward upright against the lean",
      ),
      airLean: slider(0.4, 0, 1, 0.05, "Share of the lean kept in the air"),
      "Leg Solver": folder({
        keepFeetPlanted: slider(
          1,
          0,
          1,
          0.05,
          "On the ground, how fully the legs bend and stretch to keep the feet where the animation puts them while the body leans; 0 lets the feet swing with the hips",
        ),
        legSolverInAir: slider(
          0,
          0,
          1,
          0.05,
          "The same in the air, where stretched poses make it less exact",
        ),
        legSolverBlendTime: slider(
          0.1,
          0,
          0.5,
          0.01,
          "Seconds the leg solver takes to fade between ground and air",
        ),
        maxLegStretch: slider(
          0.995,
          0.9,
          1,
          0.001,
          "Share of a leg's full length it may straighten to; beyond it the hips drop so the foot still reaches",
        ),
      }),
    },
    { collapsed: true },
  )
}

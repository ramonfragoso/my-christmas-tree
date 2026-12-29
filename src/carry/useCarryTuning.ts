import { folder } from "leva"
import { slider } from "@/debug/slider"
import { useTuningControls } from "@/tuning/useTuningControls"

export function useCarryTuning() {
  return useTuningControls(
    "Carry",
    {
      largestBox: slider(
        1.75,
        0.3,
        3,
        0.05,
        "Widest Crate or Gift Box in meters the Player can Grab; a wider one is only scenery to climb",
      ),
      roomOverHair: slider(
        0.12,
        0,
        0.5,
        0.01,
        "Meters between the hair and the resting Cup; the Carry Lag sags into this room and stops at the hair",
      ),
      contactHeight: slider(
        0.5,
        0,
        1,
        0.01,
        "Where the wrists sit on the Cup: 0 under it, 1 at its widest point",
      ),
      handWrap: slider(
        1,
        0,
        1,
        0.01,
        "How far the hands lie along the Cup: 0 keeps them straight on the arms, 1 lays them flat around it",
      ),
      longestArmStretch: slider(
        2.4,
        1,
        4,
        0.05,
        "Most an arm stretches, as a multiple of its own length; the Carry Lag cannot lift the Cup past it",
      ),
      longestLegStretch: slider(
        1.3,
        1,
        2,
        0.01,
        "Most a leg stretches during a Carry, as a multiple of its own length, so the feet keep the Run's steps under the raised, leaning body",
      ),
      letGoTime: slider(
        0.1,
        0,
        0.5,
        0.01,
        "Seconds the arms and body take to leave the Carry Pose once the Plunger is gone, about two thirds of the way; 0 snaps",
      ),
      swayTime: slider(
        0.12,
        0,
        0.6,
        0.01,
        "Seconds the Cup takes to follow the body's forward and sideways sway, about two thirds of the way; longer holds it steadier over the Run, 0 keeps it rigid on the pose",
      ),
      "Carry Lag": folder({
        lagFrequency: slider(
          2.5,
          0.5,
          8,
          0.1,
          "Swings per second of the carried Cup on its spring; lower follows later and looks heavier",
        ),
        lagBounciness: slider(
          0.5,
          0,
          0.95,
          0.01,
          "How much the Cup overshoots and rebounds; 0 only lags behind",
        ),
      }),
    },
    { collapsed: true },
  )
}

export type CarryTuning = ReturnType<typeof useCarryTuning>

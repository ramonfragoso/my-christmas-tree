import { folder } from "leva"
import { slider } from "@/debug/slider"
import { useTuningControls } from "@/tuning/useTuningControls"

export function useLedgeHandsTuning() {
  return useTuningControls(
    "Ledge Hands",
    {
      reachTime: slider(
        0.12,
        0,
        0.6,
        0.01,
        "Seconds the arms take to reach for a ledge in sight, about two thirds of the way, and to ease back when the Ledge Grab does not happen",
      ),
      swingInTime: slider(
        0.12,
        0,
        1,
        0.01,
        "Seconds after a Ledge Grab for the body to swing under the hands and into the Hang Loop, about two thirds of the way; it hides the capsule's jump to the ledge",
      ),
      wallFacingTime: slider(
        0.08,
        0.01,
        0.5,
        0.01,
        "Seconds the Player Model takes to turn square to the wall once a ledge is in sight, about two thirds of the way",
      ),
      handSpacing: slider(
        0.6,
        0.1,
        1.2,
        0.01,
        "Meters between the two hands on a straight edge; the Mixamo hang has them 0.62 apart",
      ),
      minHandSpacing: slider(
        0.25,
        0,
        1,
        0.01,
        "Closest the hands move together, in meters, at a corner or on a narrow Piece",
      ),
      handOutFromWall: slider(
        0,
        -0.2,
        0.2,
        0.005,
        "Meters the wrist sits out from the wall; negative puts it over the ledge top",
      ),
      handAboveLedge: slider(
        0,
        -0.2,
        0.2,
        0.005,
        "Meters the wrist sits above the ledge top; negative hangs it below the edge",
      ),
      maxArmStretch: slider(
        0.98,
        0.8,
        1,
        0.005,
        "Share of an arm's full length it may straighten to while reaching and holding",
      ),
      "Grab Bounce": folder({
        grabBounceAmount: slider(
          0.3,
          0,
          0.8,
          0.01,
          "How much the body (not the head) stretches down from the hands on a Ledge Grab at full strength; it then squashes back once and settles",
        ),
        grabBounceBase: slider(
          0.5,
          0,
          1,
          0.05,
          "Share of the full Grab Bounce every Ledge Grab gets, even one caught at the top of a Jump",
        ),
        grabBounceFullSpeed: slider(
          12,
          1,
          30,
          0.5,
          "Falling speed in m/s at the Ledge Grab that gives the full Grab Bounce",
        ),
        grabBounceFrequency: slider(
          3,
          1,
          8,
          0.1,
          "Stretch-to-squash swings per second of the Grab Bounce; higher is snappier",
        ),
        grabBounceDecay: slider(
          0.12,
          0.02,
          0.5,
          0.01,
          "Seconds the Grab Bounce takes to die down by about two thirds; longer shows more rebounds",
        ),
      }),
    },
    { collapsed: true },
  )
}

export type LedgeHandsTuning = ReturnType<typeof useLedgeHandsTuning>

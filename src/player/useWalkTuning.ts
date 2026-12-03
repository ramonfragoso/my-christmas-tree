import { slider } from "@/debug/slider"
import { useTuningControls } from "@/tuning/useTuningControls"

export function useWalkTuning() {
  return useTuningControls(
    "Walk",
    {
      maxWalkSpeed: slider(9.3, 0.5, 15, 0.1, "Meters per second at full tilt"),
      minWalkSpeed: slider(
        2,
        0,
        10,
        0.1,
        "Meters per second at the slightest stick tilt past the deadzone; keys always walk at full speed",
      ),
      accelerationTime: slider(0.12, 0.01, 1, 0.01, "Seconds from standing still to full speed"),
      decelerationTime: slider(
        0.08,
        0.01,
        1,
        0.01,
        "Seconds from full speed to a stop after letting go, on the ground",
      ),
      turnTime: slider(
        0.1,
        0.01,
        1,
        0.01,
        "Seconds from full speed to a stop when pushing the opposite way; turning back then takes the acceleration time",
      ),
      airControl: slider(
        0.6,
        0,
        1,
        0.01,
        "Share of the ground's acceleration and turning grip kept in the air",
      ),
      airDecelerationTime: slider(
        0.5,
        0.01,
        3,
        0.01,
        "Seconds from full speed to a stop after letting go in the air; longer keeps the momentum",
      ),
      maxClimbAngle: slider(
        45,
        0,
        89,
        1,
        "Steepest slope in degrees the Player can walk up; steeper slopes slide it down and do not count as ground",
      ),
      stepHeight: slider(
        0.3,
        0,
        1,
        0.01,
        "Tallest ledge in meters Walk climbs without jumping, on the ground only",
      ),
      snapToGround: slider(
        0.3,
        0,
        1,
        0.01,
        "Meters the Player is pulled down to stay on ramps and steps instead of falling off them",
      ),
    },
    { collapsed: true },
  )
}

export type WalkTuning = ReturnType<typeof useWalkTuning>

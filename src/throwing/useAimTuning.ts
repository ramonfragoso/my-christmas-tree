import { slider } from "@/debug/slider"
import { useTuningControls } from "@/tuning/useTuningControls"

export function useAimTuning() {
  return useTuningControls(
    "Aim",
    {
      minSpeed: slider(6, 1, 30, 0.1, "Launch speed in m/s of a tap and of an empty Charge"),
      maxSpeed: slider(18, 5, 50, 0.1, "Launch speed in m/s of a full Charge"),
      tapTime: slider(
        0.2,
        0.05,
        1,
        0.01,
        "Seconds the Throw button must be held to start a Charge",
      ),
      maxChargeTime: slider(2, 0.5, 5, 0.1, "Seconds of holding that fill the Charge"),
      aimFov: slider(50, 25, 90, 1, "Vertical field of view in degrees while aiming"),
      aimDistance: slider(2.4, 1, 8, 0.1, "Meters from the camera to the look point while aiming"),
      aimShoulder: slider(0.7, -1.5, 1.5, 0.01, "Sideways shift of the camera while aiming"),
      aimMouseSensitivity: slider(0.001, 0.0002, 0.01, 0.0001, "Radians per pixel while aiming"),
      aimStickLookSpeed: slider(1.5, 0.3, 10, 0.1, "Radians per second of the right stick aiming"),
      aimWalkSpeed: slider(2, 0, 10, 0.1, "Meters per second at full tilt while aiming"),
      aimBlendTime: slider(0.15, 0.01, 1, 0.01, "Seconds to move the camera in or out of aiming"),
      chargedFov: slider(38, 20, 90, 1, "Field of view in degrees at a full Charge"),
      chargedDistance: slider(1.8, 0.8, 8, 0.1, "Camera distance in meters at a full Charge"),
    },
    { collapsed: true },
  )
}

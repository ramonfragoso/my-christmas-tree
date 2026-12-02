import { slider } from "@/debug/slider"
import { useTuningControls } from "@/tuning/useTuningControls"

export function usePlayerTuning() {
  return useTuningControls(
    "Player",
    {
      walkSpeed: slider(4, 0.5, 15, 0.1, "Meters per second at full tilt"),
      capsuleRadius: slider(
        0.3,
        0.1,
        0.6,
        0.01,
        "Thickness of the Player's body in meters; its height stays the same",
      ),
      color: "#d9d2c3",
      stickLookSpeed: slider(
        3,
        0.5,
        10,
        0.1,
        "Radians per second the camera orbits with the right stick fully tilted",
      ),
      mouseSensitivity: slider(0.002, 0.0005, 0.01, 0.0001, "Radians per pixel of mouse movement"),
    },
    { collapsed: true },
  )
}

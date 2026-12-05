import { folder } from "leva"
import { slider } from "@/debug/slider"
import { useTuningControls } from "@/tuning/useTuningControls"

export function usePlayerTuning() {
  return useTuningControls(
    "Player",
    {
      capsuleRadius: slider(
        0.2,
        0.1,
        0.6,
        0.01,
        "Thickness of the Player's body in meters, fit to the Player Model's hips and torso without the arms; its height stays the same",
      ),
      color: "#d9d2c3",
      facingTime: slider(
        0.08,
        0.01,
        0.5,
        0.01,
        "Seconds the Player Model takes to turn about two thirds of the way toward where the Player walks; only the model turns, never the body",
      ),
      stickLookSpeed: slider(
        3,
        0.5,
        10,
        0.1,
        "Radians per second the camera orbits with the right stick fully tilted",
      ),
      mouseSensitivity: slider(0.002, 0.0005, 0.01, 0.0001, "Radians per pixel of mouse movement"),
      Debug: folder({ showCollider: { value: false, label: "Show collider" } }),
    },
    { collapsed: true },
  )
}

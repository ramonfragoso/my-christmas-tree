import { slider } from "@/debug/slider"
import { useTuningControls } from "@/tuning/useTuningControls"

export function useTitleShotTuning() {
  return useTuningControls(
    "Title Shot",
    {
      turn: slider(28, -180, 180, 1, "Degrees around the Player the camera stands at"),
      distance: slider(4.2, 1, 20, 0.1, "Meters from the camera to the Player"),
      height: slider(0.7, 0.1, 6, 0.05, "Meters of the camera above the Floor"),
      aimHeight: slider(1.7, 0, 8, 0.05, "Meters above the Floor the camera looks at"),
      aside: slider(
        1.5,
        -5,
        5,
        0.05,
        "Meters the view shifts left, leaving the Player on the right",
      ),
      fov: slider(48, 20, 100, 1, "Vertical field of view in degrees"),
      playerTurn: slider(-14, -180, 180, 1, "Degrees the Player looks past the camera"),
      sway: slider(5, 0, 30, 0.5, "Degrees the camera drifts to each side"),
      swayTime: slider(24, 4, 90, 1, "Seconds of one drift there and back"),
      rush: slider(1.6, 0, 4, 0.1, "Meters the camera moves forward as the curtain closes"),
    },
    { collapsed: true },
  )
}

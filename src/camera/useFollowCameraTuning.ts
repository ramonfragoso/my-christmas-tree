import { slider } from "@/debug/slider"
import { useTuningControls } from "@/tuning/useTuningControls"

export function useFollowCameraTuning() {
  return useTuningControls(
    "Camera",
    {
      distance: slider(4, 1.5, 12, 0.1, "Meters from the camera to the point it looks at"),
      lookHeight: slider(1.4, 0.2, 2.5, 0.01, "Height above the Player's feet the camera looks at"),
      shoulder: slider(0, -1.5, 1.5, 0.01, "Sideways shift of the camera, right is positive"),
      fov: slider(60, 30, 100, 1, "Vertical field of view in degrees"),
    },
    { collapsed: true },
  )
}

import { slider } from "@/debug/slider"
import { useTouchDevice } from "@/touch/touchDevice"
import { useTuningControls } from "@/tuning/useTuningControls"

export function useFollowCameraTuning() {
  const computer = useTuningControls("Camera", followCameraSchema(), { collapsed: true })
  const mobile = useTuningControls("Mobile Camera", followCameraSchema(), { collapsed: true })
  const own = useTouchDevice() ? mobile : computer
  return { ...own, shotLookHeight: computer.lookHeight }
}

function followCameraSchema() {
  return {
    distance: slider(4, 1.5, 12, 0.1, "Meters from the camera to the point it looks at"),
    lookHeight: slider(1.4, 0.2, 2.5, 0.01, "Height above the Player's feet the camera looks at"),
    shoulder: slider(0, -1.5, 1.5, 0.01, "Sideways shift of the camera, right is positive"),
    fov: slider(60, 30, 100, 1, "Vertical field of view in degrees"),
    horizontalFollowTime: slider(
      0.06,
      0,
      0.5,
      0.01,
      "Seconds the camera lags behind the Player sideways and forward; none while aiming",
    ),
    verticalFollowTime: slider(
      0.25,
      0,
      1,
      0.01,
      "Seconds the camera takes to settle on a new height",
    ),
    verticalMargin: slider(
      2.5,
      0,
      6,
      0.1,
      "Meters the Player may rise above where it last stood before the camera follows it up",
    ),
    nearestDistance: slider(
      0.6,
      0.2,
      4,
      0.05,
      "Closest the camera comes when looking steeply up brings it down to the ground; walls can still push it closer",
    ),
    collisionRadius: slider(
      0.15,
      0.1,
      0.19,
      0.01,
      "Meters the camera keeps from anything solid; below the Player's own radius, or it would start inside the wall the Player leans on",
    ),
    returnTime: slider(
      0.35,
      0,
      2,
      0.01,
      "Seconds the camera takes to back off again once nothing is in the way; it comes closer at once",
    ),
    runDistance: slider(1, 0, 4, 0.1, "Meters the camera falls back at full running speed"),
    runFov: slider(5, 0, 25, 0.5, "Degrees the field of view widens at full running speed"),
    runTime: slider(0.5, 0, 2, 0.05, "Seconds the camera takes to follow a change of speed"),
  }
}

import { slider } from "@/debug/slider"
import { useTuningControls } from "@/tuning/useTuningControls"

export function useCourseEditorTuning() {
  return useTuningControls(
    "Course Editor",
    {
      snap: {
        value: true,
        hint: "Snap the Gizmo to the grid; numbers typed in the panel never snap",
      },
      moveSnap: slider(0.25, 0.05, 2, 0.05, "Meters the Gizmo moves Pieces and the Spawn by"),
      turnSnap: slider(15, 1, 90, 1, "Degrees the Gizmo turns Pieces and the Spawn by"),
      sizeSnap: slider(0.25, 0.05, 2, 0.05, "Meters the Gizmo resizes Pieces by"),
      flySpeed: slider(10, 1, 50, 0.5, "Meters per second the Fly Camera moves"),
      fastFlyFactor: slider(3, 1, 10, 0.1, "How many times faster the Fly Camera moves with Shift"),
      flyLookSensitivity: slider(
        0.003,
        0.0005,
        0.01,
        0.0001,
        "Radians per pixel the Fly Camera turns while right mouse is held",
      ),
      flyFov: slider(60, 30, 100, 1, "Vertical field of view of the Fly Camera in degrees"),
    },
    { collapsed: true },
  )
}

export type CourseEditorTuning = ReturnType<typeof useCourseEditorTuning>

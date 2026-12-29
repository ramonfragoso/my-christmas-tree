import { slider } from "@/debug/slider"
import { useTuningControls } from "@/tuning/useTuningControls"

export function useCourseEditorTuning() {
  return useTuningControls(
    "Course Editor",
    {
      moveSnap: slider(
        0.25,
        0.05,
        2,
        0.05,
        "Meters the Gizmo moves Pieces and the Spawn by while Grid snap is on (G)",
      ),
      turnSnap: slider(
        15,
        1,
        90,
        1,
        "Degrees the Gizmo turns Pieces and the Spawn by while Grid snap is on (G)",
      ),
      sizeSnap: slider(
        0.25,
        0.05,
        2,
        0.05,
        "Meters the Gizmo resizes Pieces by while Grid snap is on (G)",
      ),
      proximitySnap: slider(
        0.15,
        0.02,
        0.5,
        0.01,
        "Meters within which a side being Moved jumps flush against a parallel side of another Piece, Prop or the Floor, and its edges line up with that neighbour's",
      ),
      flySpeed: slider(10, 1, 50, 0.5, "Meters per second the Fly Camera moves"),
      fastFlyFactor: slider(3, 1, 10, 0.1, "How many times faster the Fly Camera moves with Shift"),
      flyLookSensitivity: slider(
        0.003,
        0.0005,
        0.01,
        0.0001,
        "Radians per pixel the Fly Camera turns while right mouse is held",
      ),
      padLookSpeed: slider(
        2.5,
        0.5,
        6,
        0.1,
        "Radians per second the Fly Camera turns with the gamepad's right stick fully tilted",
      ),
      padHoldTime: slider(
        0.5,
        0.2,
        1.5,
        0.05,
        "Seconds the gamepad's B (delete) or Start (play from the Spawn) must be held",
      ),
      flyFov: slider(60, 30, 100, 1, "Vertical field of view of the Fly Camera in degrees"),
    },
    { collapsed: true },
  )
}

export type CourseEditorTuning = ReturnType<typeof useCourseEditorTuning>

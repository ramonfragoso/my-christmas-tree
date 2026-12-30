import { slider } from "@/debug/slider"
import { useTuningControls } from "@/tuning/useTuningControls"

export function useStarCatchTuning() {
  return useTuningControls(
    "Star Catch",
    {
      reach: slider(0.2, 0, 2, 0.05, "Meters around a Star at which the Player catches it"),
      spinUpTime: slider(0.9, 0.2, 3, 0.05, "Seconds the Star spins faster and faster"),
      spinTurns: slider(4.5, 1, 12, 0.5, "Turns the Star makes while it spins up"),
      wobble: slider(0.3, 0, 0.6, 0.01, "How far the Star stretches and squashes as it speeds up"),
      squashTime: slider(0.3, 0.05, 1, 0.01, "Seconds the Star squashes down before the shot"),
      squash: slider(0.32, 0.1, 1, 0.01, "Share of its height left when squashed"),
      stretch: slider(1.9, 1, 3, 0.05, "Times its height when it shoots up"),
      shotTime: slider(0.55, 0.1, 2, 0.05, "Seconds the shot up takes"),
      shotHeight: slider(12, 2, 40, 0.5, "Meters the Star flies up before it is gone"),
      shotDistance: slider(4.6, 2, 10, 0.1, "Meters from the camera to the Star and the Player"),
      shotSide: slider(
        60,
        0,
        90,
        1,
        "Degrees the camera swings so the Player does not hide the Star",
      ),
      cameraTime: slider(0.18, 0.02, 1, 0.01, "Seconds the camera takes to frame the Star"),
      cameraTilt: slider(0.75, 0, 1, 0.05, "How far the camera follows the Star up"),
    },
    { collapsed: true },
  )
}

export type StarCatchTuning = ReturnType<typeof useStarCatchTuning>

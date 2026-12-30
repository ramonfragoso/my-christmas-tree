import { slider } from "@/debug/slider"
import { useTuningControls } from "@/tuning/useTuningControls"

export function useStarStationTuning() {
  return useTuningControls(
    "Star Station",
    {
      reach: slider(1, 0.3, 3, 0.05, "Meters from its box at which a Star Station can be used"),
      travelTime: slider(2.2, 0.2, 6, 0.1, "Seconds the camera takes to the Star"),
      returnTime: slider(1.6, 0.2, 6, 0.1, "Seconds the camera takes back to the Player"),
      shotFov: slider(34, 15, 80, 1, "Field of view while choosing a Star"),
      fill: slider(0.5, 0.1, 1, 0.01, "Share of the room beside the panel the Star fills"),
      elevation: slider(7, -30, 45, 1, "Degrees the camera looks down on the Star from"),
      turnRate: slider(3, 0.5, 10, 0.1, "Radians per second the right stick turns the Star"),
    },
    { collapsed: true },
  )
}

export type StarStationTuning = ReturnType<typeof useStarStationTuning>

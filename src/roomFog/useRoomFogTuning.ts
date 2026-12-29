import { slider } from "@/debug/slider"
import { useTuningControls } from "@/tuning/useTuningControls"

export function useRoomFogTuning() {
  return useTuningControls(
    "Room Fog",
    {
      fogStart: slider(
        15,
        0,
        150,
        1,
        "Meters from the camera where the Room starts to fade while the Player is outside it",
      ),
      fogEnd: slider(45, 1, 250, 1, "Meters from the camera where the Room is gone"),
      clearTime: slider(
        1,
        0.05,
        4,
        0.05,
        "Seconds the Room Fog takes to clear once the Player is in",
      ),
    },
    { collapsed: true },
  )
}

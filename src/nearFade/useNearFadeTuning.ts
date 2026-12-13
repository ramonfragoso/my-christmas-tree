import { slider } from "@/debug/slider"
import { useTuningControls } from "@/tuning/useTuningControls"

export function useNearFadeTuning() {
  return useTuningControls(
    "Near Fade",
    {
      fadeStart: slider(
        0.7,
        0.05,
        3,
        0.01,
        "Meters from the camera where things start to dissolve into dots",
      ),
      fadeEnd: slider(0.25, 0, 2, 0.01, "Meters from the camera where they are gone"),
      playerFadeStart: slider(
        1.1,
        0.1,
        4,
        0.01,
        "Meters from the camera to the Player's middle line where the whole Player starts to dissolve",
      ),
      playerFadeEnd: slider(0.5, 0, 3, 0.01, "Meters where the whole Player is gone"),
    },
    { collapsed: true },
  )
}

export type NearFadeTuning = ReturnType<typeof useNearFadeTuning>

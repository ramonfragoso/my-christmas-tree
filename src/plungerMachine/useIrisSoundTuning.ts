import { slider } from "@/debug/slider"
import { plainSliders } from "@/sound/soundSliders"
import { useTuningControls } from "@/tuning/useTuningControls"

const AS_RECORDED = { volume: 1, pitch: 0, muffle: 0 }

export function useIrisSoundTuning() {
  return useTuningControls(
    "Sound.Iris",
    {
      ...plainSliders(AS_RECORDED, "the Iris opening, and closing in reverse"),
      nearDistance: slider(
        6,
        0.5,
        30,
        0.5,
        "Meters from the Iris to the camera within which it is at its loudest; it fades with distance beyond",
      ),
    },
    { collapsed: true },
  )
}

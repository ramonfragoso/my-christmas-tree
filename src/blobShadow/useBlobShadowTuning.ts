import { slider } from "@/debug/slider"
import { useTuningControls } from "@/tuning/useTuningControls"

export function useBlobShadowTuning() {
  return useTuningControls(
    "Blob Shadow",
    {
      blobSize: slider(
        0.85,
        0.1,
        3,
        0.01,
        "Diameter in meters while the Player stands on the surface",
      ),
      blobOpacity: slider(0.55, 0, 1, 0.01, "Darkness while the Player stands on the surface"),
      blobFadeHeight: slider(
        6,
        0.5,
        20,
        0.1,
        "Meters above the surface where the Blob Shadow reaches its smallest and faintest",
      ),
    },
    { collapsed: true },
  )
}

import { slider } from "@/debug/slider"
import { useTuningControls } from "@/tuning/useTuningControls"

export function useAmbientOcclusionTuning() {
  return useTuningControls(
    "Ambient Occlusion",
    {
      enabled: false,
      radius: slider(0.25, 0.01, 2, 0.01, "How far around a pixel occluders count, in meters"),
      minPixels: slider(
        24,
        0,
        64,
        1,
        "Smallest radius in pixels of the occlusion image: far surfaces turn grainy below about 24",
      ),
      maxPixels: slider(
        96,
        16,
        512,
        1,
        "Largest radius in pixels of the occlusion image: near surfaces turn grainy when it is high",
      ),
      thickness: slider(1, 0.01, 4, 0.01, "Depth an occluder is assumed to have, in meters"),
      scale: slider(1, 0, 4, 0.01, "Darkens the occlusion (an exponent), and its grain with it"),
      samples: slider(16, 4, 32, 1, "More samples, less noise, more GPU time"),
      resolutionScale: slider(
        0.5,
        0.25,
        1,
        0.05,
        "Share of the screen size it renders at: 1 keeps fine creases and costs more GPU time",
      ),
      blurSpread: slider(
        1,
        0,
        3,
        0.05,
        "Pixels between the blur's samples: 0 shows the raw grain, 1 is just enough to hide it",
      ),
      blurEdge: slider(
        0.01,
        0.001,
        0.05,
        0.001,
        "Depth step the blur stops at, as a share of the distance to the camera",
      ),
    },
    { collapsed: true },
  )
}

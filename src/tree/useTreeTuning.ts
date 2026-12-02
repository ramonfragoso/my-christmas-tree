import { slider } from "@/debug/slider"
import { useTuningControls } from "@/tuning/useTuningControls"

export function useTreeTuning() {
  return useTuningControls(
    "Tree",
    {
      position: { value: [0, 0, 0], step: 0.1 },
      scale: {
        value: [1, 1, 1],
        min: 0.1,
        max: 3,
        step: 0.1,
      },
      rotation: { value: [0, 0, 0], step: 0.1 },
      autoRotate: false,
      rotationSpeed: slider(0.005, 0, 0.02, 0.001, "Radians the Tree turns each frame"),
    },
    { collapsed: true },
  )
}

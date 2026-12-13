import { slider } from "@/debug/slider"
import { useTuningControls } from "@/tuning/useTuningControls"

export function useTreeTuning() {
  return useTuningControls(
    "Tree",
    {
      position: { value: [0, 0, 0], step: 0.1 },
      scale: slider(1, 0, 100, 0.1, "Size of the Tree on every axis at once"),
      rotation: { value: [0, 0, 0], step: 0.1 },
      hemHeight: slider(1, 0, 10, 0.05, "Height of the lowest Level's hem above the Floor"),
      levelSize: slider(3.25, 0.1, 20, 0.05, "Size of the lowest Level; the others shrink from it"),
      levelSpacing: slider(
        1,
        0.5,
        1.5,
        0.01,
        "Gap between Levels; 1 is the spacing the shade between them was baked for. The Tree's collider is baked for the saved value: export the Tree again after changing it",
      ),
      autoRotate: false,
      rotationSpeed: slider(0.005, 0, 0.02, 0.001, "Radians the Tree turns each frame"),
    },
    { collapsed: true },
  )
}

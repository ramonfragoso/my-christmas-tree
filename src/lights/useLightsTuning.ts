import { slider } from "@/debug/slider"
import { useTuningControls } from "@/tuning/useTuningControls"

export function useLightsTuning() {
  return useTuningControls(
    "Lighting",
    {
      ambientIntensity: slider(1.27, 0, 10, 0.01),
      moonIntensity: slider(9.6, 0, 10, 0.1, "The cyan directional light through the window"),
      moonPosition: { value: [0, 10, 8], step: 0.5 },
      moonColor: "#00ffef",
      fireIntensity: slider(54.6, 0, 200, 0.1, "The orange light swaying in the fireplace"),
      firePosition: { value: [-5.0, 2.0, 0.29], step: 0.01 },
      fireColor: "#f27f00",
      emberIntensity: slider(35.4, 0, 50, 0.1, "The red light swaying against the Fire Light"),
      emberColor: "#c10202",
      fillIntensity: slider(33.4, 0, 50, 0.1, "The still warm light high in the far corner"),
      fillColor: "#cb8d3e",
      swayRange: slider(0.98, 0, 2, 0.01, "How far the Fire and Ember Lights sway, in meters"),
      swaySpeed: slider(2, 0, 50, 0.01, "How fast the Fire and Ember Lights sway"),
    },
    { collapsed: true },
  )
}

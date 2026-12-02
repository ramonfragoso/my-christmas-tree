import { slider } from "@/debug/slider"
import { useTuningControls } from "@/tuning/useTuningControls"

export function useWindowGlassTuning() {
  return useTuningControls(
    "Window Glass",
    {
      transparent: true,
      opacity: slider(0.05, 0, 1, 0.01),
      color: "#ffffff",
      emissive: "#97f3ff",
      emissiveIntensity: slider(3.06, 0, 5, 0.01),
      roughness: slider(0.1, 0, 1, 0.01),
      metalness: slider(0.1, 0, 1, 0.01),
      ior: slider(1.5, 1, 2.333, 0.01, "Overridden by reflectivity, which three turns into an ior"),
      reflectivity: slider(0.16, 0, 1, 0.01),
      transmission: slider(
        0.62,
        0,
        1,
        0.01,
        "Above 0 three renders the scene a second time for the glass",
      ),
      thickness: slider(0.11, 0, 5, 0.01),
      clearcoat: slider(1, 0, 1, 0.01),
      clearcoatRoughness: slider(0.1, 0, 1, 0.01),
      specularIntensity: slider(1, 0, 2, 0.01),
      specularColor: "#ffffff",
    },
    { collapsed: true },
  )
}

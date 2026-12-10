import { slider } from "@/debug/slider"
import { useTuningControls } from "@/tuning/useTuningControls"

export function useFoliageTuning() {
  return useTuningControls(
    "Foliage",
    {
      color: "#067a14",
      emissive: "#000000",
      roughness: slider(0.065, 0, 1, 0.005, "Lower is glossier; the plastic in Blender is 0.065"),
      metalness: slider(0, 0, 1, 0.01),
      ior: slider(1.5, 1, 2.333, 0.01),
      clearcoat: slider(0, 0, 1, 0.01, "A second glossy layer over the plastic"),
      clearcoatRoughness: slider(0.03, 0, 1, 0.01),
      sheen: slider(0, 0, 1, 0.01),
      sheenColor: "#ffffff",
      sheenRoughness: slider(0.5, 0, 1, 0.01),
      specularIntensity: slider(1, 0, 2, 0.01),
      specularColor: "#ffffff",
      normalScale: slider(2.5, 0, 6, 0.01, "Depth of the baked wrinkles and seams"),
      aoMapIntensity: slider(1, 0, 2, 0.01, "Darkness of the baked creases in ambient light"),
      envMapIntensity: slider(1, 0, 3, 0.01, "Strength of the sky's reflections on the plastic"),
    },
    { collapsed: true },
  )
}

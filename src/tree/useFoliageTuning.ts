import { slider } from "@/debug/slider"
import { useTuningControls } from "@/tuning/useTuningControls"

export function useFoliageTuning() {
  return useTuningControls(
    "Foliage",
    {
      transparent: false,
      opacity: slider(1, 0, 1, 0.01),
      color: "#ffffff",
      emissive: "#012404",
      roughness: slider(0.7, 0, 1, 0.01),
      metalness: slider(0.51, 0, 1, 0.01),
      ior: slider(
        1.65,
        1,
        2.333,
        0.01,
        "Overridden by reflectivity, which three turns into an ior",
      ),
      reflectivity: slider(0.26, 0, 1, 0.01),
      iridescence: slider(0.43, 0, 1, 0.01),
      iridescenceIOR: slider(2.15, 1, 2.333, 0.01),
      sheen: slider(0.1, 0, 1, 0.01),
      sheenColor: "#d8e21c",
      sheenRoughness: slider(0.21, 0, 1, 0.01),
      clearcoat: slider(0, 0, 1, 0.01),
      clearcoatRoughness: slider(0, 0, 1, 0.01),
      specularIntensity: slider(1.62, 0, 2, 0.01),
      specularColor: "#ffffff",
      flatShading: false,
      displacementScale: slider(0.21, -1, 1, 0.0001),
      normalScale: slider(1.0, 0, 2, 0.01),
      aoMapIntensity: slider(2.0, 0, 2, 0.01),
      repeatX: slider(10.0, 0.1, 10, 0.1),
      repeatY: slider(10.0, 0.1, 10, 0.1),
      mapScale: slider(1, 0.1, 10, 0.1, "Divides every texture's repeat"),
      colorMapScale: slider(1, 0.1, 10, 0.1),
      normalMapScale: slider(1, 0.1, 10, 0.1),
      aoMapScale: slider(1, 0.1, 10, 0.1),
      roughnessMapScale: slider(1, 0.1, 10, 0.1),
      displacementMapScale: slider(
        0.0,
        -10,
        10,
        0.01,
        "Divides the height map's repeat; 0 makes the repeat infinite",
      ),
    },
    { collapsed: true },
  )
}

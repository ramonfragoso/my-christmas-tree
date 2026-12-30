import { folder } from "leva"
import { slider } from "@/debug/slider"
import { useTuningControls } from "@/tuning/useTuningControls"

export const SHADOW_TYPES = ["Basic", "PCF", "VSM"] as const

export type ShadowTypeName = (typeof SHADOW_TYPES)[number]

const SHADOW_MAP_SIZES = [512, 1024, 2048, 4096]

export function useRenderLightsTuning() {
  return useTuningControls(
    "Render",
    {
      Lights: folder(
        {
          keyColor: { value: "#fff0e0", label: "key color" },
          keyIntensity: {
            ...slider(
              3,
              0,
              10,
              0.01,
              "The Key Light: a directional light that follows the Player, so its shadows reach as far around it as shadow reach",
            ),
            label: "key intensity",
          },
          keyAzimuth: {
            ...slider(
              -35,
              -180,
              180,
              1,
              "Degrees around the Player the Key Light comes from; 0 is from +z, the side the Follow Camera starts on",
            ),
            label: "key azimuth",
          },
          keyElevation: {
            ...slider(
              40,
              0,
              90,
              1,
              "Degrees above the horizon; higher lets the hair shade the face",
            ),
            label: "key elevation",
          },
          keyCastShadows: { value: true, label: "key casts shadows" },
          hemisphereSky: { value: "#d4e1ff", label: "hemisphere sky" },
          hemisphereGround: { value: "#c98a7a", label: "hemisphere ground" },
          hemisphereIntensity: {
            ...slider(
              1.2,
              0,
              5,
              0.01,
              "Sky light from above and warm bounce from below; the ground color warms undersides",
            ),
            label: "hemisphere intensity",
          },
          environmentIntensity: {
            ...slider(1, 0, 3, 0.01, "Strength of the night environment map's lighting"),
            label: "environment intensity",
          },
          shadowType: {
            value: "PCF" as ShadowTypeName,
            options: [...SHADOW_TYPES],
            label: "shadow type",
          },
          shadowReach: {
            ...slider(
              30,
              4,
              100,
              1,
              "Meters around the Player the Key Light casts shadows; the same shadow map is stretched over them, so farther is softer",
            ),
            label: "shadow reach",
          },
          shadowFade: {
            ...slider(
              0.15,
              0,
              1,
              0.01,
              "Share of the reach over which shadows fade out at its edge; 0 ends them in a hard line",
            ),
            label: "shadow edge fade",
          },
          shadowMapSize: { value: 4096, options: SHADOW_MAP_SIZES, label: "shadow map size" },
          shadowDepthBias: {
            ...slider(
              0.06,
              0,
              0.5,
              0.005,
              "Meters a surface must be behind another to be in its shadow, whatever the reach; too low speckles surfaces, too high detaches shadows from what casts them",
            ),
            label: "shadow bias",
          },
          shadowNormalBias: {
            ...slider(
              0,
              0,
              0.2,
              0.001,
              "Meters the shadow is looked up along the surface normal; it follows the normal map, so bumpy surfaces get ragged shadow edges",
            ),
            label: "shadow normal bias",
          },
          shadowRadius: {
            ...slider(2, 0, 8, 0.1, "Key Light shadow blur radius in texels (PCF and VSM)"),
            label: "shadow blur",
          },
        },
        { collapsed: true },
      ),
    },
    { collapsed: true },
  )
}

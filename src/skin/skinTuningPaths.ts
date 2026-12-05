import type { Vector3Tuple } from "three"
import {
  type SkinSettings,
  WARM_ZONE_IDS,
  WARM_ZONE_LABELS,
  type WarmZone,
  type WarmZoneId,
} from "./skinSettings"

export const SKIN_FOLDER = "Character"

export const SKIN_PATH = "Character.Skin"

type ScalarKey = Exclude<keyof SkinSettings, "zones">

export const SKIN_FOLDERS: Record<ScalarKey, string> = {
  skinColor: "Color",
  paintDetail: "Color",
  shadowHueShift: "Color",
  shadowSaturation: "Color",
  shadowDarkness: "Color",
  shadowColorOverride: "Color",
  shadowColor: "Color",
  mode: "Shading",
  roughness: "Shading",
  specular: "Shading",
  wrap: "Shading",
  softness: "Shading",
  offset: "Shading",
  bandPosition: "Shading",
  bandSoftness: "Shading",
  steps: "Shading",
  terminatorWarmth: "Shading",
  ambientWarmth: "Shading",
  sphereNormalAmount: "Head",
  headCenterOffset: "Head",
  warmStrength: "Warm zones",
  warmTintOverride: "Warm zones",
  warmTint: "Warm zones",
  aoStrength: "AO",
  aoTint: "AO",
  rimStrength: "Rim",
  rimPower: "Rim",
  rimColorOverride: "Rim",
  rimColor: "Rim",
  rimLightDirOnly: "Rim",
}

export const SCALAR_KEYS = Object.keys(SKIN_FOLDERS) as ScalarKey[]

export const ZONE_KEYS = ["position", "radius", "strength"] as const

export type ZoneKey = (typeof ZONE_KEYS)[number]

export const SKIN_COLOR_INPUT_PATH = "Render.Color.skinColorInput"

export const MIRROR_ZONES_PATH = `${SKIN_PATH}.Warm zones.mirrorZones`

export const UNSAVED_SKIN_PATHS = [
  `${SKIN_PATH}.Debug`,
  `${SKIN_PATH}.AO.showAO`,
  `${SKIN_PATH}.Warm zones.showGizmos`,
  SKIN_COLOR_INPUT_PATH,
]

export function scalarPath(key: ScalarKey) {
  return `${SKIN_PATH}.${SKIN_FOLDERS[key]}.${key}`
}

export function zoneInputKey(id: WarmZoneId, key: ZoneKey) {
  return `${id}${key[0].toUpperCase()}${key.slice(1)}`
}

export function zonePath(id: WarmZoneId, key: ZoneKey) {
  return `${SKIN_PATH}.Warm zones.${WARM_ZONE_LABELS[id]}.${zoneInputKey(id, key)}`
}

export function settingsFromPanel(values: Record<string, unknown>): SkinSettings {
  const scalars = Object.fromEntries(SCALAR_KEYS.map((key) => [key, values[key]]))
  const zones = Object.fromEntries(
    WARM_ZONE_IDS.map((id) => [
      id,
      {
        position: [...(values[zoneInputKey(id, "position")] as Vector3Tuple)] as Vector3Tuple,
        radius: values[zoneInputKey(id, "radius")] as number,
        strength: values[zoneInputKey(id, "strength")] as number,
      } satisfies WarmZone,
    ]),
  )
  return { ...(scalars as Omit<SkinSettings, "zones">), zones } as SkinSettings
}

export function panelEntries(settings: SkinSettings): [string, unknown][] {
  const scalars = SCALAR_KEYS.map((key): [string, unknown] => [scalarPath(key), settings[key]])
  const zones = WARM_ZONE_IDS.flatMap((id) =>
    ZONE_KEYS.map((key): [string, unknown] => [zonePath(id, key), settings.zones[id][key]]),
  )
  return [...scalars, ...zones]
}

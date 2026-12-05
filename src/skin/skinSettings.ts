import type { Vector3Tuple } from "three"

export const SKIN_MODES = ["Wrap", "PBR", "Toon ramp"] as const

export type SkinMode = (typeof SKIN_MODES)[number]

export const SKIN_VIEWS = ["final", "albedo only", "lighting only", "AO only", "normals"] as const

export type SkinView = (typeof SKIN_VIEWS)[number]

export const WARM_ZONE_IDS = ["nose", "cheekL", "cheekR", "earL", "earR"] as const

export type WarmZoneId = (typeof WARM_ZONE_IDS)[number]

export type WarmZone = { position: Vector3Tuple; radius: number; strength: number }

export const WARM_ZONE_LABELS: Record<WarmZoneId, string> = {
  nose: "Nose",
  cheekL: "Cheek L",
  cheekR: "Cheek R",
  earL: "Ear L",
  earR: "Ear R",
}

export const WARM_ZONE_PAIRS: Partial<Record<WarmZoneId, WarmZoneId>> = {
  cheekL: "cheekR",
  cheekR: "cheekL",
  earL: "earR",
  earR: "earL",
}

export type SkinSettings = {
  skinColor: string
  paintDetail: number
  shadowHueShift: number
  shadowSaturation: number
  shadowDarkness: number
  shadowColorOverride: boolean
  shadowColor: string
  mode: SkinMode
  roughness: number
  specular: number
  wrap: number
  softness: number
  offset: number
  bandPosition: number
  bandSoftness: number
  steps: number
  terminatorWarmth: number
  ambientWarmth: number
  sphereNormalAmount: number
  headCenterOffset: Vector3Tuple
  warmStrength: number
  warmTintOverride: boolean
  warmTint: string
  zones: Record<WarmZoneId, WarmZone>
  aoStrength: number
  aoTint: number
  rimStrength: number
  rimPower: number
  rimColorOverride: boolean
  rimColor: string
  rimLightDirOnly: boolean
}

export const AUTHORED_SKIN_COLOR = "#efb28c"

export const DEFAULT_SKIN_SETTINGS: SkinSettings = {
  skinColor: AUTHORED_SKIN_COLOR,
  paintDetail: 1,
  shadowHueShift: 0.25,
  shadowSaturation: 0.2,
  shadowDarkness: 0.3,
  shadowColorOverride: false,
  shadowColor: "#c0705a",
  mode: "Wrap",
  roughness: 0.6,
  specular: 0.5,
  wrap: 0.5,
  softness: 0.35,
  offset: 0.35,
  bandPosition: 0.5,
  bandSoftness: 0.12,
  steps: 1,
  terminatorWarmth: 0.35,
  ambientWarmth: 0.35,
  sphereNormalAmount: 0.7,
  headCenterOffset: [0, 0, 0],
  warmStrength: 1,
  warmTintOverride: false,
  warmTint: "#ec8f86",
  zones: {
    nose: { position: [0, 1.17, -0.22], radius: 0.05, strength: 0.35 },
    cheekL: { position: [-0.1, 1.16, -0.19], radius: 0.07, strength: 0.4 },
    cheekR: { position: [0.1, 1.16, -0.19], radius: 0.07, strength: 0.4 },
    earL: { position: [-0.27, 1.21, 0], radius: 0.06, strength: 0.6 },
    earR: { position: [0.27, 1.21, 0], radius: 0.06, strength: 0.6 },
  },
  aoStrength: 0.8,
  aoTint: 0.7,
  rimStrength: 0.35,
  rimPower: 3,
  rimColorOverride: false,
  rimColor: "#ffe4d0",
  rimLightDirOnly: true,
}

export const SKIN_PRESETS: Record<string, string> = {
  Porcelain: "#f8e0d2",
  Light: AUTHORED_SKIN_COLOR,
  Honey: "#d9a06e",
  Tan: "#b97c52",
  Brown: "#8a5637",
  Deep: "#4f2f22",
  Blue: "#6c9fd8",
  Green: "#79bf72",
}

export function copySkinSettings(settings: SkinSettings): SkinSettings {
  return JSON.parse(JSON.stringify(settings))
}

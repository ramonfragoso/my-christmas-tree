import { Color, type HSL, LinearSRGBColorSpace, SRGBColorSpace } from "three"
import type { SkinSettings } from "./skinSettings"

export const SKIN_COLOR_INPUTS = ["sRGB (correct)", "linear (wrong)"] as const

export type SkinColorInput = (typeof SKIN_COLOR_INPUTS)[number]

export type SkinColors = {
  skin: Color
  shadow: Color
  warm: Color
  terminator: Color
  rim: Color
}

const WARM_HUE = 0.01

const PEACH_HUE = 0.06

const WARM_HUE_PULL = 0.5

const WARM_SATURATION_GAIN = 0.3

const WARM_LIGHTNESS = 0.95

const TERMINATOR_HUE_PULL = 0.65

const TERMINATOR_SATURATION_GAIN = 0.55

const TERMINATOR_LIGHTNESS = 0.55

const RIM_HUE_PULL = 0.4

const RIM_SATURATION = 0.6

const RIM_LIGHTEN = 0.6

const FULL_TURN = 1

const HALF_TURN = 0.5

const hsl: HSL = { h: 0, s: 0, l: 0 }

export function createSkinColors(): SkinColors {
  return {
    skin: new Color(),
    shadow: new Color(),
    warm: new Color(),
    terminator: new Color(),
    rim: new Color(),
  }
}

export function deriveSkinColors(
  colors: SkinColors,
  settings: SkinSettings,
  input: SkinColorInput,
) {
  readSkinColor(colors.skin, settings.skinColor, input)
  colors.skin.getHSL(hsl, SRGBColorSpace)
  const { h, s, l } = hsl
  const shadowLightness = l * (1 - settings.shadowDarkness)
  if (settings.shadowColorOverride) readSkinColor(colors.shadow, settings.shadowColor, input)
  else {
    colors.shadow.setHSL(
      towardHue(h, WARM_HUE, settings.shadowHueShift),
      gainSaturation(s, settings.shadowSaturation),
      shadowLightness,
      SRGBColorSpace,
    )
  }
  if (settings.warmTintOverride) readSkinColor(colors.warm, settings.warmTint, input)
  else {
    colors.warm.setHSL(
      towardHue(h, WARM_HUE, WARM_HUE_PULL),
      gainSaturation(s, WARM_SATURATION_GAIN),
      l * WARM_LIGHTNESS,
      SRGBColorSpace,
    )
  }
  colors.terminator.setHSL(
    towardHue(h, WARM_HUE, TERMINATOR_HUE_PULL),
    gainSaturation(s, TERMINATOR_SATURATION_GAIN),
    shadowLightness + (l - shadowLightness) * TERMINATOR_LIGHTNESS,
    SRGBColorSpace,
  )
  if (settings.rimColorOverride) readSkinColor(colors.rim, settings.rimColor, input)
  else {
    colors.rim.setHSL(
      towardHue(h, PEACH_HUE, RIM_HUE_PULL),
      s * RIM_SATURATION,
      l + (1 - l) * RIM_LIGHTEN,
      SRGBColorSpace,
    )
  }
  return colors
}

export function readSkinColor(target: Color, hex: string, input: SkinColorInput) {
  if (input === "linear (wrong)") return target.setStyle(hex, LinearSRGBColorSpace)
  return target.setStyle(hex, SRGBColorSpace)
}

function towardHue(hue: number, target: number, amount: number) {
  const shortest = ((((target - hue + HALF_TURN) % FULL_TURN) + FULL_TURN) % FULL_TURN) - HALF_TURN
  return (((hue + shortest * amount) % FULL_TURN) + FULL_TURN) % FULL_TURN
}

function gainSaturation(saturation: number, gain: number) {
  return saturation + (1 - saturation) * gain
}

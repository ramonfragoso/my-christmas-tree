import {
  ClampToEdgeWrapping,
  DataTexture,
  DataUtils,
  HalfFloatType,
  LinearFilter,
  MathUtils,
  NoColorSpace,
  RGBAFormat,
  type Vector3,
} from "three"

const RAMP_WIDTH = 256

const CHANNELS = 4

const TERMINATOR_PEAK = 4

const SMOOTH_GRADIENT = 1

const OPAQUE = DataUtils.toHalfFloat(1)

export type RampShape = {
  bandPosition: number
  bandSoftness: number
  steps: number
  terminatorWarmth: number
}

export function createSkinRamp() {
  const ramp = new DataTexture(
    new Uint16Array(RAMP_WIDTH * CHANNELS),
    RAMP_WIDTH,
    1,
    RGBAFormat,
    HalfFloatType,
  )
  ramp.colorSpace = NoColorSpace
  ramp.magFilter = LinearFilter
  ramp.minFilter = LinearFilter
  ramp.wrapS = ClampToEdgeWrapping
  ramp.wrapT = ClampToEdgeWrapping
  ramp.generateMipmaps = false
  return ramp
}

export function paintSkinRamp(
  ramp: DataTexture,
  shape: RampShape,
  shadowRatio: Vector3,
  terminatorRatio: Vector3,
) {
  const data = ramp.image.data as Uint16Array
  const from = shape.bandPosition - shape.bandSoftness
  const to = shape.bandPosition + shape.bandSoftness
  for (let texel = 0; texel < RAMP_WIDTH; texel++) {
    const across = (texel + 0.5) / RAMP_WIDTH
    const lit = stepped(MathUtils.smoothstep(across, from, to), shape.steps)
    const band = lit * (1 - lit) * TERMINATOR_PEAK * shape.terminatorWarmth
    const offset = texel * CHANNELS
    const channels = [shadowRatio.x, shadowRatio.y, shadowRatio.z]
    const terminator = [terminatorRatio.x, terminatorRatio.y, terminatorRatio.z]
    for (let channel = 0; channel < 3; channel++) {
      const shaded = MathUtils.lerp(channels[channel], 1, lit)
      data[offset + channel] = DataUtils.toHalfFloat(
        MathUtils.lerp(shaded, terminator[channel], band),
      )
    }
    data[offset + 3] = OPAQUE
  }
  ramp.needsUpdate = true
}

function stepped(lit: number, steps: number) {
  if (steps <= SMOOTH_GRADIENT) return lit
  return Math.round(lit * (steps - 1)) / (steps - 1)
}

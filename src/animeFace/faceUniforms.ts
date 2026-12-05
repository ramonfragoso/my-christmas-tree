import { Color, Vector2 } from "three"
import { uniform } from "three/tsl"
import { EXPRESSIONS, type FaceEffect, mouthIndex, STARTING_EXPRESSION } from "./faceExpressions"

export const FACE_INK = "#141418"

export const DEFAULT_IRIS_COLOR = FACE_INK

export const DEFAULT_BLUSH_COLOR = "#f7a8c4"

export const DEFAULT_BROW_WEIGHT = 0.17

const EYES_OPEN = 1

const SHOWN = 1

const HIDDEN = 0

export function createFaceUniforms() {
  const starting = EXPRESSIONS[STARTING_EXPRESSION]
  return {
    time: uniform(0),
    look: uniform(new Vector2()),
    blink: uniform(EYES_OPEN),
    lidOpen: uniform(starting.lidOpen),
    lidTilt: uniform(starting.lidTilt),
    browTilt: uniform(starting.browTilt),
    browCurve: uniform(starting.browCurve),
    mouth: uniform(mouthIndex(starting.mouth)),
    spiral: uniform(HIDDEN),
    blushOn: uniform(SHOWN),
    shy: uniform(HIDDEN),
    sweat: uniform(HIDDEN),
    anger: uniform(HIDDEN),
    browWeight: uniform(DEFAULT_BROW_WEIGHT),
    iris: uniform(new Color(DEFAULT_IRIS_COLOR)),
    blushColor: uniform(new Color(DEFAULT_BLUSH_COLOR)),
  }
}

export type FaceUniforms = ReturnType<typeof createFaceUniforms>

export type ExpressionUniform = "lidOpen" | "lidTilt" | "browTilt" | "browCurve"

export const EXPRESSION_UNIFORMS: readonly ExpressionUniform[] = [
  "lidOpen",
  "lidTilt",
  "browTilt",
  "browCurve",
]

export function effectUniform(uniforms: FaceUniforms, effect: FaceEffect) {
  if (effect === "blush") return uniforms.blushOn
  return uniforms[effect]
}

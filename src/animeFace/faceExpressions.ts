import type { FacePartId } from "./faceParts"

export const FACE_EFFECTS = ["blush", "shy", "sweat", "anger", "spiral"] as const

export type FaceEffect = (typeof FACE_EFFECTS)[number]

export const EFFECT_LABELS: Record<FaceEffect, string> = {
  blush: "Blush",
  shy: "Shy lines",
  sweat: "Sweat drop",
  anger: "Anger mark",
  spiral: "Spiral eyes",
}

export const EFFECT_ONLY_ITS_TOGGLE_CHANGES: FaceEffect = "blush"

export const PARTS_POPPED_BY: Record<FaceEffect, readonly FacePartId[]> = {
  blush: [],
  shy: ["blushL", "blushR"],
  sweat: ["sweat"],
  anger: ["anger"],
  spiral: ["eyeL", "eyeR"],
}

export const MOUTH_SHAPES = ["Smile", "Frown", "O", ":3", "Flat"] as const

export type MouthShape = (typeof MOUTH_SHAPES)[number]

export type Expression = {
  lidOpen: number
  lidTilt: number
  browY: number
  browTilt: number
  browCurve: number
  mouth: MouthShape
  effects: readonly FaceEffect[]
}

export const EXPRESSIONS = {
  Neutral: {
    lidOpen: 1,
    lidTilt: 0,
    browY: 0,
    browTilt: 0,
    browCurve: 0.35,
    mouth: "Smile",
    effects: [],
  },
  Happy: {
    lidOpen: 0.82,
    lidTilt: -0.15,
    browY: 0.02,
    browTilt: -0.12,
    browCurve: 0.5,
    mouth: "Smile",
    effects: [],
  },
  Angry: {
    lidOpen: 0.78,
    lidTilt: 0.9,
    browY: -0.035,
    browTilt: 0.5,
    browCurve: 0.05,
    mouth: "Frown",
    effects: ["anger"],
  },
  Sad: {
    lidOpen: 0.85,
    lidTilt: -0.8,
    browY: 0.015,
    browTilt: -0.45,
    browCurve: 0.15,
    mouth: "Frown",
    effects: [],
  },
  Surprised: {
    lidOpen: 1.12,
    lidTilt: 0,
    browY: 0.06,
    browTilt: 0,
    browCurve: 0.6,
    mouth: "O",
    effects: [],
  },
  Sleepy: {
    lidOpen: 0.42,
    lidTilt: -0.3,
    browY: -0.01,
    browTilt: -0.15,
    browCurve: 0.2,
    mouth: "Smile",
    effects: [],
  },
  Shy: {
    lidOpen: 0.78,
    lidTilt: -0.35,
    browY: 0.02,
    browTilt: -0.35,
    browCurve: 0.25,
    mouth: ":3",
    effects: ["shy"],
  },
  Upset: {
    lidOpen: 0.5,
    lidTilt: 0.05,
    browY: -0.01,
    browTilt: -0.2,
    browCurve: 0.1,
    mouth: "Flat",
    effects: ["sweat"],
  },
  Dizzy: {
    lidOpen: 1,
    lidTilt: 0,
    browY: 0.02,
    browTilt: -0.4,
    browCurve: 0.2,
    mouth: "Frown",
    effects: ["spiral"],
  },
} as const satisfies Record<string, Expression>

export type ExpressionName = keyof typeof EXPRESSIONS

export const EXPRESSION_NAMES = Object.keys(EXPRESSIONS) as ExpressionName[]

export const STARTING_EXPRESSION: ExpressionName = "Neutral"

export const STARTING_EFFECTS: Record<FaceEffect, boolean> = {
  blush: true,
  shy: false,
  sweat: false,
  anger: false,
  spiral: false,
}

export function mouthIndex(shape: MouthShape) {
  return MOUTH_SHAPES.indexOf(shape)
}

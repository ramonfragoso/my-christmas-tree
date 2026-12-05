export type FacePartId =
  "eyeL" | "eyeR" | "browL" | "browR" | "mouth" | "blushL" | "blushR" | "sweat" | "anger"

export type FacePartShape = "eye" | "brow" | "mouth" | "blush" | "sweat" | "anger"

export type FacePlacement = {
  yaw: number
  pitch: number
  float: number
  size: number
  roll: number
}

export type FacePlacements = Record<FacePartId, FacePlacement>

export type FacePart = {
  id: FacePartId
  label: string
  width: number
  height: number
  shape: FacePartShape
  side: number
  pair?: FacePartId
  renderOrder: number
  placement: FacePlacement
}

export const PLACEMENT_KEYS = ["yaw", "pitch", "float", "size", "roll"] as const

export type PlacementKey = (typeof PLACEMENT_KEYS)[number]

export const MIRRORED_KEYS: readonly PlacementKey[] = ["yaw", "roll"]

export const SHADER_UNIT = 0.13

const LEFT = -1

const RIGHT = 1

const CENTERED = 0

const BLUSH_ORDER = 2

const FEATURE_ORDER = 3

const BROW_ORDER = 4

const MARK_ORDER = 5

export const FACE_PARTS: readonly FacePart[] = [
  {
    id: "eyeL",
    label: "Eye L",
    width: 2.5,
    height: 3.2,
    shape: "eye",
    side: LEFT,
    pair: "eyeR",
    renderOrder: FEATURE_ORDER,
    placement: {
      yaw: -0.3,
      pitch: 0.02,
      float: 0.04,
      size: 1,
      roll: 0,
    },
  },
  {
    id: "eyeR",
    label: "Eye R",
    width: 2.5,
    height: 3.2,
    shape: "eye",
    side: RIGHT,
    pair: "eyeL",
    renderOrder: FEATURE_ORDER,
    placement: {
      yaw: 0.3,
      pitch: 0.02,
      float: 0.04,
      size: 1,
      roll: 0,
    },
  },
  {
    id: "browL",
    label: "Brow L",
    width: 3.2,
    height: 2,
    shape: "brow",
    side: LEFT,
    pair: "browR",
    renderOrder: BROW_ORDER,
    placement: {
      yaw: -0.32,
      pitch: 0.33,
      float: 0.11,
      size: 1,
      roll: 0,
    },
  },
  {
    id: "browR",
    label: "Brow R",
    width: 3.2,
    height: 2,
    shape: "brow",
    side: RIGHT,
    pair: "browL",
    renderOrder: BROW_ORDER,
    placement: {
      yaw: 0.32,
      pitch: 0.33,
      float: 0.11,
      size: 1,
      roll: 0,
    },
  },
  {
    id: "mouth",
    label: "Mouth",
    width: 2.2,
    height: 1.6,
    shape: "mouth",
    side: CENTERED,
    renderOrder: FEATURE_ORDER,
    placement: {
      yaw: 0,
      pitch: -0.3,
      float: 0.03,
      size: 1,
      roll: 0,
    },
  },
  {
    id: "blushL",
    label: "Blush L",
    width: 2.4,
    height: 1.6,
    shape: "blush",
    side: CENTERED,
    pair: "blushR",
    renderOrder: BLUSH_ORDER,
    placement: {
      yaw: -0.48,
      pitch: -0.2,
      float: 0.02,
      size: 1,
      roll: 0,
    },
  },
  {
    id: "blushR",
    label: "Blush R",
    width: 2.4,
    height: 1.6,
    shape: "blush",
    side: CENTERED,
    pair: "blushL",
    renderOrder: BLUSH_ORDER,
    placement: {
      yaw: 0.48,
      pitch: -0.2,
      float: 0.02,
      size: 1,
      roll: 0,
    },
  },
  {
    id: "sweat",
    label: "Sweat drop",
    width: 1.3,
    height: 1.9,
    shape: "sweat",
    side: CENTERED,
    renderOrder: MARK_ORDER,
    placement: {
      yaw: 0.62,
      pitch: 0.48,
      float: 0.14,
      size: 1.1,
      roll: -0.15,
    },
  },
  {
    id: "anger",
    label: "Anger mark",
    width: 1.7,
    height: 1.7,
    shape: "anger",
    side: CENTERED,
    renderOrder: MARK_ORDER,
    placement: {
      yaw: -0.5,
      pitch: 0.58,
      float: 0.14,
      size: 1,
      roll: 0,
    },
  },
]

export function facePart(id: FacePartId) {
  const part = FACE_PARTS.find((candidate) => candidate.id === id)
  if (!part) throw new Error(`No face part "${id}"`)
  return part
}

export function defaultPlacements(): FacePlacements {
  const entries = FACE_PARTS.map((part) => [part.id, { ...part.placement }])
  return Object.fromEntries(entries) as FacePlacements
}

export function mirroredValue(key: PlacementKey, value: number) {
  return MIRRORED_KEYS.includes(key) ? -value : value
}

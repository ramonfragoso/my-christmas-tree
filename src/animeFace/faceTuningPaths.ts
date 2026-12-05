import { MathUtils } from "three"
import type { FaceEffect } from "./faceExpressions"
import type { FacePart, FacePlacement, PlacementKey } from "./faceParts"

export const FACE_FOLDER = "Face"

export const FACE_STATE_FOLDERS = ["Face.Expression", "Face.Effects", "Face.Mouth"]

export const EXPRESSION_PATH = "Face.Expression.expression"

export const MOUTH_PATH = "Face.Mouth.mouth"

export const MIRROR_PATH = "Face.Placement.mirror"

const ANGLE_KEYS: readonly PlacementKey[] = ["yaw", "pitch", "roll"]

const RADIAN_DECIMALS = 1e4

export function effectPath(effect: FaceEffect) {
  return `Face.Effects.${effect}`
}

export function placementInputKey(part: FacePart, key: PlacementKey) {
  return `${part.id}${key[0].toUpperCase()}${key.slice(1)}`
}

export function placementPath(part: FacePart, key: PlacementKey) {
  return `Face.Placement.${part.label}.${placementInputKey(part, key)}`
}

export function isAngle(key: PlacementKey) {
  return ANGLE_KEYS.includes(key)
}

export function toPanel(key: PlacementKey, value: number) {
  return isAngle(key) ? MathUtils.radToDeg(value) : value
}

export function fromPanel(key: PlacementKey, value: number) {
  if (!isAngle(key)) return value
  return Math.round(MathUtils.degToRad(value) * RADIAN_DECIMALS) / RADIAN_DECIMALS
}

export function placementFromPanel(values: Record<string, unknown>, part: FacePart): FacePlacement {
  const read = (key: PlacementKey) => fromPanel(key, values[placementInputKey(part, key)] as number)
  return {
    yaw: read("yaw"),
    pitch: read("pitch"),
    float: read("float"),
    size: read("size"),
    roll: read("roll"),
  }
}

import { MathUtils, type Quaternion, Vector3 } from "three"
import { cupTurnedToward } from "./plungerHold"
import { CUP_FACE } from "./plungerShape"

const CUP_FIRST = -0.5

const into = new Vector3()

const cupOut = new Vector3()

const along = new Vector3()

export type StickingTuning = { stickingAngle: number; handleLean: number }

export function cupHitFirst(normalOnPlunger: { z: number }) {
  return normalOnPlunger.z < CUP_FIRST
}

export function squareEnough(flying: Vector3, surfaceOut: Vector3, tuning: StickingTuning) {
  const facing = -flying.dot(surfaceOut) / flying.length()
  return facing >= Math.cos(MathUtils.degToRad(tuning.stickingAngle))
}

export function stuckPlacement(
  contact: Vector3,
  surfaceOut: Vector3,
  flying: Vector3,
  tuning: StickingTuning,
  place: { at: Vector3; turn: Quaternion },
) {
  into.copy(surfaceOut).negate()
  cupOut.copy(into).lerp(along.copy(flying).normalize(), tuning.handleLean).normalize()
  cupTurnedToward(cupOut, place.turn)
  place.at.copy(contact).addScaledVector(cupOut, CUP_FACE)
  return place
}

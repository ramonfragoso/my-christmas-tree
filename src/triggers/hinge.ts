import { Euler, MathUtils, Quaternion, Vector3, type Vector3Tuple } from "three"
import type { GroupMove } from "@/courses/course"

export type Hinge = {
  axis: Vector3
  through: Vector3
  angle: number
  slide: number
}

const SMALLEST_TURN = MathUtils.degToRad(0.5)

const angles = new Euler()

const turn = new Quaternion()

const shift = new Vector3()

const across = new Vector3()

const swing = new Quaternion()

export function hingeOf({ rotation, offset }: GroupMove): Hinge | null {
  angles.set(...radians(rotation))
  turn.setFromEuler(angles)
  if (turn.w < 0) turn.set(-turn.x, -turn.y, -turn.z, -turn.w)
  const angle = 2 * Math.acos(Math.min(turn.w, 1))
  if (angle < SMALLEST_TURN) return null
  const axis = new Vector3(turn.x, turn.y, turn.z).divideScalar(Math.sin(angle / 2))
  shift.fromArray(offset)
  const slide = shift.dot(axis)
  shift.addScaledVector(axis, -slide)
  across.crossVectors(axis, shift).multiplyScalar(1 / Math.tan(angle / 2))
  const through = new Vector3().addVectors(shift, across).multiplyScalar(0.5)
  return {
    axis,
    through,
    angle,
    slide,
  }
}

export function swungAt(hinge: Hinge, angle: number, from: Vector3, out: Vector3) {
  swing.setFromAxisAngle(hinge.axis, angle)
  return out
    .copy(from)
    .sub(hinge.through)
    .applyQuaternion(swing)
    .add(hinge.through)
    .addScaledVector(hinge.axis, (hinge.slide * angle) / hinge.angle)
}

export function swungTurn(hinge: Hinge, angle: number, from: Quaternion, out: Quaternion) {
  return out.copy(from).premultiply(swing.setFromAxisAngle(hinge.axis, angle))
}

export function movedPoint(move: GroupMove, point: Vector3, out: Vector3) {
  angles.set(...radians(move.rotation))
  return out.copy(point).applyEuler(angles).add(shift.fromArray(move.offset))
}

export function movedTurn(move: GroupMove, from: Quaternion, out: Quaternion) {
  angles.set(...radians(move.rotation))
  return out.copy(from).premultiply(turn.setFromEuler(angles))
}

export function radians([x, y, z]: Vector3Tuple): Vector3Tuple {
  return [MathUtils.degToRad(x), MathUtils.degToRad(y), MathUtils.degToRad(z)]
}

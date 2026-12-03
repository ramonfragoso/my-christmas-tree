import { MathUtils, Vector3 } from "three"
import type { WalkTuning } from "./useWalkTuning"

const STANDING = 0

const target = new Vector3()

const change = new Vector3()

export type WalkWish = { direction: Vector3; tilt: number; maxSpeed: number }

export function walkTowardWish(
  velocity: Vector3,
  wish: WalkWish,
  tuning: WalkTuning,
  airborne: boolean,
  seconds: number,
) {
  const topSpeed = wish.maxSpeed
  const targetSpeed =
    wish.tilt > STANDING
      ? MathUtils.lerp(Math.min(tuning.minWalkSpeed, topSpeed), topSpeed, wish.tilt)
      : STANDING
  target.copy(wish.direction).multiplyScalar(targetSpeed)
  change.set(target.x - velocity.x, 0, target.z - velocity.z)
  const gap = change.length()
  const step = rateFor(velocity, targetSpeed, tuning, airborne) * seconds
  if (gap <= step) {
    velocity.x = target.x
    velocity.z = target.z
    return
  }
  velocity.x += (change.x / gap) * step
  velocity.z += (change.z / gap) * step
}

function rateFor(velocity: Vector3, targetSpeed: number, tuning: WalkTuning, airborne: boolean) {
  const grip = airborne ? tuning.airControl : 1
  const fullSpeed = tuning.maxWalkSpeed
  const stopping = fullSpeed / (airborne ? tuning.airDecelerationTime : tuning.decelerationTime)
  if (targetSpeed === STANDING) return stopping
  const pushingBack = velocity.x * target.x + velocity.z * target.z < 0
  if (pushingBack) return (fullSpeed / tuning.turnTime) * grip
  const currentSpeed = Math.hypot(velocity.x, velocity.z)
  if (targetSpeed < currentSpeed) return stopping
  return (fullSpeed / tuning.accelerationTime) * grip
}

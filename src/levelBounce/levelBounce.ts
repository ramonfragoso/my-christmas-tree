import { MathUtils, type Vector3 } from "three"
import type { LevelBounceTuning } from "./useLevelBounceTuning"

const FULL_CONTROL = 1

const FACING_DOWN = -0.3

export function bounceOff(
  velocity: Vector3,
  outward: Vector3,
  tuning: LevelBounceTuning,
  hopSpeed: number,
) {
  const into = Math.min(0, velocity.dot(outward))
  velocity.addScaledVector(outward, tuning.bounceSpeed - into * (1 + tuning.bounceShare))
  if (outward.y > FACING_DOWN) velocity.y = Math.max(velocity.y, hopSpeed)
}

export function walkControlAfter(sinceBounce: number, tuning: LevelBounceTuning) {
  if (tuning.controlTime <= 0) return FULL_CONTROL
  return MathUtils.clamp(sinceBounce / tuning.controlTime, 0, FULL_CONTROL)
}

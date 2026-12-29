import { MathUtils, type Vector3 } from "three"
import type { OrbitView } from "@/player/orbitView"
import { starSpot } from "@/stars/starSpot"

export type EntryShotTiming = {
  turnTime: number
  holdTime: number
  returnTime: number
}

export const entryShot = {
  running: false,
  returning: false,
  time: 0,
  startYaw: 0,
  startElevation: 0,
  starting: false,
}

export function startEntryShot() {
  entryShot.running = true
  entryShot.starting = true
  entryShot.returning = false
  entryShot.time = 0
}

export function cancelEntryShot() {
  entryShot.running = false
  entryShot.returning = false
}

export function advanceEntryShot(
  view: OrbitView,
  lookAt: Vector3,
  timing: EntryShotTiming,
  restElevation: number,
  delta: number,
) {
  if (!entryShot.running) return 0
  if (entryShot.starting) {
    entryShot.starting = false
    entryShot.startYaw = view.yaw
    entryShot.startElevation = view.elevation
  }
  entryShot.time += delta
  const sinceHold = entryShot.time - timing.turnTime - timing.holdTime
  entryShot.returning = sinceHold > 0
  const weight = entryShot.returning
    ? 1 - MathUtils.smootherstep(sinceHold, 0, timing.returnTime)
    : MathUtils.smootherstep(entryShot.time, 0, timing.turnTime)

  const towardTree = Math.atan2(lookAt.x, lookAt.z)
  const upToStar = -Math.atan2(starSpot.height - lookAt.y, Math.hypot(lookAt.x, lookAt.z))
  const turn = MathUtils.euclideanModulo(towardTree - entryShot.startYaw + Math.PI, 2 * Math.PI)
  view.yaw = entryShot.returning ? towardTree : entryShot.startYaw + (turn - Math.PI) * weight
  const from = entryShot.returning ? restElevation : entryShot.startElevation
  view.elevation = MathUtils.lerp(from, upToStar, weight)

  if (sinceHold >= timing.returnTime) cancelEntryShot()
  return weight
}

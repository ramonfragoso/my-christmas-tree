import type { JumpTuning } from "./useJumpTuning"

export type ArcPhase = "none" | "held" | "cut" | "assist"

export type JumpArc = {
  launchSpeed: number
  riseGravity: number
  cutGravity: number
  fallGravity: number
}

export function jumpArcOf(tuning: JumpTuning): JumpArc {
  const { maxJumpHeight, minJumpHeight, timeToPeak, fallGravityScale } = tuning
  const riseGravity = (2 * maxJumpHeight) / (timeToPeak * timeToPeak)
  const launchSpeed = (2 * maxJumpHeight) / timeToPeak
  const lowest = Math.min(minJumpHeight, maxJumpHeight)
  return {
    launchSpeed,
    riseGravity,
    cutGravity: (launchSpeed * launchSpeed) / (2 * lowest),
    fallGravity: riseGravity * fallGravityScale,
  }
}

const NEARLY_THERE = 0.01

export function cutGravityFor(
  arc: JumpArc,
  tuning: JumpTuning,
  upwardSpeed: number,
  risen: number,
) {
  const leftToLowest = tuning.minJumpHeight - risen
  if (leftToLowest < NEARLY_THERE) return arc.cutGravity
  const reachesLowest = (upwardSpeed * upwardSpeed) / (2 * leftToLowest)
  return Math.max(reachesLowest, arc.riseGravity)
}

export function gravityNow(
  arc: JumpArc,
  tuning: JumpTuning,
  phase: ArcPhase,
  upwardSpeed: number,
  cutGravity: number,
) {
  const rising = upwardSpeed > 0
  if (rising && phase === "cut") return cutGravity
  const base = rising ? arc.riseGravity : arc.fallGravity
  const hanging = phase === "held" && Math.abs(upwardSpeed) < tuning.peakHangSpeed
  return hanging ? base * tuning.peakGravityScale : base
}

export function liftSpeedFor(arc: JumpArc, height: number) {
  return Math.sqrt(2 * arc.riseGravity * height)
}

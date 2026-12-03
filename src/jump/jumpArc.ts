import type { JumpTuning } from "./useJumpTuning"

export type ArcPhase = "none" | "held" | "coast" | "assist"

export type JumpArc = {
  launchSpeed: number
  thrustTime: number
  riseGravity: number
  fallGravity: number
}

export function jumpArcOf(tuning: JumpTuning): JumpArc {
  const { maxJumpHeight, timeToPeak, fallGravityScale } = tuning
  const minJumpHeight = Math.min(tuning.minJumpHeight, maxJumpHeight)
  const tapTimeToPeak = (timeToPeak * 2 * minJumpHeight) / (maxJumpHeight + minJumpHeight)
  const launchSpeed = (2 * minJumpHeight) / tapTimeToPeak
  const riseGravity = launchSpeed / tapTimeToPeak
  return {
    launchSpeed,
    thrustTime: (maxJumpHeight - minJumpHeight) / launchSpeed,
    riseGravity,
    fallGravity: riseGravity * fallGravityScale,
  }
}

export function gravityNow(arc: JumpArc, tuning: JumpTuning, phase: ArcPhase, upwardSpeed: number) {
  const base = upwardSpeed > 0 ? arc.riseGravity : arc.fallGravity
  const hanging = phase === "held" && Math.abs(upwardSpeed) < tuning.peakHangSpeed
  return hanging ? base * tuning.peakGravityScale : base
}

export function liftSpeedFor(arc: JumpArc, height: number) {
  return Math.sqrt(2 * arc.riseGravity * height)
}

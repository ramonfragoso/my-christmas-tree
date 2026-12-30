import { MathUtils } from "three"
import type { StarCatchTuning } from "./useStarCatchTuning"

export type CatchPhase = "spinning" | "squashing" | "shooting" | "gone"

export type CatchPose = {
  phase: CatchPhase
  progress: number
  turn: number
  tall: number
  wide: number
  lift: number
  shown: number
}

const FULL_TURN = Math.PI * 2

const TURNS_WHILE_SQUASHED = 0.35

const TURNS_WHILE_SHOOTING = 2.5

const WOBBLES = 4

const MOMENTUM = 2.4

const SQUASHED_BY = 0.75

const STRETCHED_BY = 0.22

const FADES_FROM = 0.5

const SETTLES_AT = 1.25

export function catchPose(pose: CatchPose, time: number, tuning: StarCatchTuning) {
  const { spinUpTime, squashTime, shotTime } = tuning
  const sinceSquash = time - spinUpTime
  const sinceShot = sinceSquash - squashTime
  pose.lift = 0
  pose.shown = 1
  if (sinceSquash < 0) spinUp(pose, time / spinUpTime, tuning)
  else if (sinceShot < 0) squashDown(pose, sinceSquash / squashTime, tuning)
  else shootUp(pose, sinceShot / shotTime, tuning)
  pose.wide = 1 / Math.sqrt(pose.tall)
  return pose
}

function spinUp(pose: CatchPose, share: number, { spinTurns, wobble }: StarCatchTuning) {
  pose.phase = "spinning"
  pose.progress = share
  pose.turn = FULL_TURN * spinTurns * share ** MOMENTUM
  const swing = Math.sin(FULL_TURN * WOBBLES * share ** 1.5)
  pose.tall = 1 + wobble * share ** 1.2 * swing
}

function squashDown(pose: CatchPose, share: number, { spinTurns, squash }: StarCatchTuning) {
  pose.phase = "squashing"
  pose.progress = share
  pose.turn = FULL_TURN * (spinTurns + TURNS_WHILE_SQUASHED * share)
  const down = 1 - (1 - Math.min(share / SQUASHED_BY, 1)) ** 3
  pose.tall = MathUtils.lerp(1, squash, down)
}

function shootUp(pose: CatchPose, share: number, tuning: StarCatchTuning) {
  const at = Math.min(share, 1)
  pose.phase = share < 1 ? "shooting" : "gone"
  pose.progress = at
  pose.turn = FULL_TURN * (tuning.spinTurns + TURNS_WHILE_SQUASHED + TURNS_WHILE_SHOOTING * at)
  const stretching = MathUtils.smoothstep(at, 0, STRETCHED_BY)
  const settling = MathUtils.smoothstep(at, STRETCHED_BY, 1)
  pose.tall = MathUtils.lerp(
    MathUtils.lerp(tuning.squash, tuning.stretch, stretching),
    SETTLES_AT,
    settling,
  )
  pose.lift = tuning.shotHeight * (1 - (1 - at) ** 2)
  pose.shown = 1 - MathUtils.smoothstep(at, FADES_FROM, 1)
}

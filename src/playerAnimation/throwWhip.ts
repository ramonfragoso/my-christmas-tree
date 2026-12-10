import { easeToward } from "./easing"

export type WhipTuning = {
  snapTime: number
  letGoAt: number
  extraReach: number
  wobbleSpeed: number
  wobbleDecay: number
  wobbleAmount: number
  snapStretch: number
  endSquash: number
}

type WhipPhase = "rest" | "snap" | "wobble" | "fade"

const AIM_POSE = 0

const FORWARD_POSE = 1

const SETTLED_AFTER_DECAYS = 6

const SETTLED_REACH = 0.002

const SQUASH_ATTACK_SECONDS = 0.03

const FULL_TURN = Math.PI * 2

export function stretchAtLetGo(charge: number, tuning: WhipTuning) {
  const from = AIM_POSE - charge
  const peak = FORWARD_POSE + charge * tuning.extraReach
  return snapStretch(Math.max(tuning.letGoAt, from), from, peak, tuning)
}

function snapStretch(reach: number, from: number, peak: number, tuning: WhipTuning) {
  const progress = (reach - from) / (peak - from)
  return 1 + tuning.snapStretch * Math.sin(Math.PI * progress)
}

export class ThrowWhip {
  private phase: WhipPhase = "rest"
  private reach = AIM_POSE
  private from = AIM_POSE
  private peak = FORWARD_POSE
  private elapsed = 0
  private released = true

  throwFrom(charge: number, tuning: WhipTuning) {
    this.phase = "snap"
    this.from = AIM_POSE - charge
    this.reach = this.from
    this.peak = FORWARD_POSE + charge * tuning.extraReach
    this.released = false
  }

  cut() {
    if (this.phase === "wobble") this.phase = "fade"
  }

  advance(seconds: number, tuning: WhipTuning, fadeTime: number) {
    if (this.phase === "snap") this.snap(seconds, tuning)
    else if (this.phase === "wobble") this.wobble(seconds, tuning)
    else if (this.phase === "fade") this.fade(seconds, fadeTime)
  }

  get inHand() {
    return this.phase === "snap" && !this.released
  }

  get snapping() {
    return this.phase === "snap"
  }

  get wobbling() {
    return this.phase === "wobble"
  }

  get bend() {
    return this.phase === "snap" ? Math.max(AIM_POSE - this.reach, 0) : 0
  }

  get forward() {
    if (this.phase === "rest") return 0
    return this.phase === "snap" ? Math.max(this.reach, AIM_POSE) : this.reach
  }

  stretch(tuning: WhipTuning) {
    if (this.phase === "snap") return snapStretch(this.reach, this.from, this.peak, tuning)
    if (this.phase === "rest") return 1
    const attack = Math.min(this.elapsed / SQUASH_ATTACK_SECONDS, 1)
    return 1 - tuning.endSquash * attack * (this.reach / this.peak)
  }

  private snap(seconds: number, tuning: WhipTuning) {
    const reached = this.reach + seconds / tuning.snapTime
    if (!this.released && reached >= tuning.letGoAt) {
      this.reach = Math.max(this.reach, tuning.letGoAt)
      this.released = true
      return
    }
    this.reach = reached
    if (this.reach < this.peak) return
    this.reach = this.peak
    this.released = true
    this.phase = "wobble"
    this.elapsed = 0
  }

  private wobble(seconds: number, tuning: WhipTuning) {
    this.elapsed += seconds
    if (this.elapsed > tuning.wobbleDecay * SETTLED_AFTER_DECAYS) return this.settle()
    const dying = Math.exp(-this.elapsed / tuning.wobbleDecay)
    const swing = Math.cos(FULL_TURN * tuning.wobbleSpeed * this.elapsed)
    this.reach = this.peak * dying * (1 - tuning.wobbleAmount + tuning.wobbleAmount * swing)
  }

  private fade(seconds: number, fadeTime: number) {
    this.elapsed += seconds
    this.reach = easeToward(this.reach, AIM_POSE, fadeTime, seconds)
    if (Math.abs(this.reach) < SETTLED_REACH) this.settle()
  }

  private settle() {
    this.phase = "rest"
    this.reach = AIM_POSE
  }
}

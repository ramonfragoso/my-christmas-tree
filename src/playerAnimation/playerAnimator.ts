import {
  type AnimationAction,
  type AnimationClip,
  AnimationMixer,
  LoopOnce,
  type Object3D,
} from "three"
import { CLIPS, clipNamed, HEAD_BONE, HIPS_BONE, JUMP_MARKS, SPINE_BONES } from "./clips"
import { BodyLean, type LeanTuning } from "./bodyLean"
import { easeToward } from "./easing"
import { type BounceTuning, LandingBounce } from "./landingBounce"
import { type LegTuning, LegSolver } from "./legSolver"

export type AnimatorInput = {
  grounded: boolean
  hanging: boolean
  upwardSpeed: number
  groundSpeed: number
}

export type AnimatorTuning = BounceTuning &
  LeanTuning &
  LegTuning & {
    cycleSpeed: number
    maxPlaybackRate: number
    blendTime: number
    minSpeed: number
    takeoffSpeed: number
    peakSpeed: number
    peakPlaybackRate: number
    landingPlaybackRate: number
    landingRunCut: number
    airBlendTime: number
    groundBlendTime: number
    fallIdleAfter: number
    fallIdleBlendTime: number
  }

export type AnimatorPhase = "ground" | "rise" | "peak" | "fall" | "hang" | "land"

export class PlayerAnimator {
  readonly mixer: AnimationMixer
  private readonly model: Object3D
  phase: AnimatorPhase = "ground"
  private readonly idle: AnimationAction
  private readonly run: AnimationAction
  private readonly jump: AnimationAction
  private readonly fallIdle: AnimationAction
  private jumpTime = 0
  private fallingFor = 0
  private landingFor = 0
  private groundWeight = 1
  private runWeight = 0
  private fallIdleWeight = 0
  private fallingSpeed = 0
  private legWeight = 1
  private readonly bounce: LandingBounce
  private readonly lean: BodyLean
  private readonly legs: LegSolver

  constructor(model: Object3D, clips: AnimationClip[]) {
    this.mixer = new AnimationMixer(model)
    this.idle = this.mixer.clipAction(clipNamed(clips, CLIPS.idle))
    this.run = this.mixer.clipAction(clipNamed(clips, CLIPS.run))
    this.jump = this.mixer.clipAction(clipNamed(clips, CLIPS.jump))
    this.fallIdle = this.mixer.clipAction(clipNamed(clips, CLIPS.fallIdle))
    const head = model.getObjectByName(HEAD_BONE)
    if (!head) throw new Error(`The Player Model has no "${HEAD_BONE}" bone; export it again`)
    this.bounce = new LandingBounce(model, head)
    const hips = boneNamed(model, HIPS_BONE)
    this.lean = new BodyLean(
      model,
      hips,
      SPINE_BONES.map((name) => boneNamed(model, name)),
      head,
    )
    this.legs = new LegSolver(model, hips)
    this.model = model
    this.jump.setLoop(LoopOnce, 1)
    this.jump.clampWhenFinished = true
    this.jump.paused = true
  }

  start() {
    for (const action of this.actions()) action.play()
    this.applyWeights()
  }

  stop() {
    for (const action of this.actions()) action.stop()
  }

  update(input: AnimatorInput, tuning: AnimatorTuning, seconds: number) {
    this.advancePhase(input, tuning, seconds)
    this.easeWeights(input, tuning, seconds)
    this.applyWeights()
    this.jump.time = Math.min(this.jumpTime, this.jump.getClip().duration)
    this.run.setEffectiveTimeScale(
      runPlaybackRate(input.groundSpeed, tuning.cycleSpeed, tuning.maxPlaybackRate),
    )
    this.mixer.update(seconds)
    this.shapeBody(input, tuning, seconds)
    this.bounce.update(seconds, tuning)
    if (!input.grounded) this.fallingSpeed = Math.max(-input.upwardSpeed, 0)
  }

  private shapeBody(input: AnimatorInput, tuning: AnimatorTuning, seconds: number) {
    const airborne = !input.grounded && !input.hanging
    this.legWeight = easeToward(
      this.legWeight,
      airborne ? tuning.legSolverInAir : tuning.keepFeetPlanted,
      tuning.legSolverBlendTime,
      seconds,
    )
    this.model.updateWorldMatrix(true, true)
    this.legs.capture()
    this.lean.update(input.groundSpeed, airborne, tuning, seconds)
    this.lean.apply(tuning)
    this.legs.solve(this.legWeight, tuning)
  }

  private advancePhase(input: AnimatorInput, tuning: AnimatorTuning, seconds: number) {
    const airborne = !input.grounded && !input.hanging
    if (input.hanging) return this.enter("hang", JUMP_MARKS.falling)
    if (this.phase === "ground" || this.phase === "land" || this.phase === "hang") {
      if (airborne) return this.leaveGround(input, tuning)
    }
    if (input.grounded && this.isInAir()) return this.touchDown(tuning)
    if (this.phase === "rise") return this.rise(input, tuning, seconds)
    if (this.phase === "peak") return this.passPeak(tuning, seconds)
    if (this.phase === "fall") return this.fall(input, seconds)
    if (this.phase === "land") return this.land(input, tuning, seconds)
  }

  private touchDown(tuning: AnimatorTuning) {
    this.bounce.land(this.fallingSpeed, tuning)
    this.enter("land", JUMP_MARKS.touchdown)
  }

  private leaveGround(input: AnimatorInput, tuning: AnimatorTuning) {
    if (input.upwardSpeed > tuning.takeoffSpeed) return this.enter("rise", 0)
    this.enter("fall", JUMP_MARKS.falling)
  }

  private rise(input: AnimatorInput, tuning: AnimatorTuning, seconds: number) {
    this.jumpTime = Math.min(this.jumpTime + seconds, JUMP_MARKS.stretched)
    if (input.upwardSpeed < tuning.peakSpeed) this.phase = "peak"
  }

  private passPeak(tuning: AnimatorTuning, seconds: number) {
    this.jumpTime += seconds * tuning.peakPlaybackRate
    if (this.jumpTime >= JUMP_MARKS.falling) this.enter("fall", JUMP_MARKS.falling)
  }

  private fall(input: AnimatorInput, seconds: number) {
    if (input.upwardSpeed < 0) this.fallingFor += seconds
  }

  private land(input: AnimatorInput, tuning: AnimatorTuning, seconds: number) {
    this.jumpTime += seconds * tuning.landingPlaybackRate
    this.landingFor += seconds
    const finished = this.jumpTime >= this.jump.getClip().duration
    const walkingAway =
      input.groundSpeed > tuning.minSpeed && this.landingFor >= tuning.landingRunCut
    if (!finished && !walkingAway) return
    this.phase = "ground"
    this.idle.time = 0
  }

  private enter(phase: AnimatorPhase, jumpTime: number) {
    if (this.phase === phase) return
    this.phase = phase
    this.jumpTime = jumpTime
    this.fallingFor = 0
    this.landingFor = 0
  }

  private isInAir() {
    return this.phase === "rise" || this.phase === "peak" || this.phase === "fall"
  }

  private easeWeights(input: AnimatorInput, tuning: AnimatorTuning, seconds: number) {
    const onGround = this.phase === "ground"
    this.groundWeight = easeToward(
      this.groundWeight,
      onGround ? 1 : 0,
      onGround ? tuning.groundBlendTime : tuning.airBlendTime,
      seconds,
    )
    this.runWeight = easeToward(
      this.runWeight,
      input.groundSpeed > tuning.minSpeed ? 1 : 0,
      tuning.blendTime,
      seconds,
    )
    const longFall = this.phase === "fall" && this.fallingFor > tuning.fallIdleAfter
    this.fallIdleWeight = easeToward(
      this.fallIdleWeight,
      longFall ? 1 : 0,
      longFall ? tuning.fallIdleBlendTime : tuning.airBlendTime,
      seconds,
    )
  }

  private applyWeights() {
    const air = 1 - this.groundWeight
    this.idle.setEffectiveWeight(this.groundWeight * (1 - this.runWeight))
    this.run.setEffectiveWeight(this.groundWeight * this.runWeight)
    this.jump.setEffectiveWeight(air * (1 - this.fallIdleWeight))
    this.fallIdle.setEffectiveWeight(air * this.fallIdleWeight)
  }

  private actions() {
    return [this.idle, this.run, this.jump, this.fallIdle]
  }
}

export function runPlaybackRate(speed: number, cycleSpeed: number, maxRate: number) {
  return Math.min(speed / cycleSpeed, maxRate)
}

function boneNamed(model: Object3D, name: string) {
  const bone = model.getObjectByName(name)
  if (!bone) throw new Error(`The Player Model has no "${name}" bone; export it again`)
  return bone
}

import {
  type AnimationAction,
  type AnimationClip,
  AnimationMixer,
  LoopOnce,
  type Object3D,
  Quaternion,
  Vector3,
} from "three"
import { ArmSolver, type HandTargets } from "./armSolver"
import {
  type BodyShares,
  CarryAnimation,
  type CarryInput,
  type CarryTuning,
} from "./carryAnimation"
import { CLIPS, clipNamed, HEAD_BONE, HIPS_BONE, JUMP_MARKS, NECK_BONE, SPINE_BONES } from "./clips"
import { BodyLean, type LeanTuning } from "./bodyLean"
import { BodySquash } from "./bodySquash"
import { ClipPose } from "./clipPose"
import { easeToward } from "./easing"
import { HandGlide } from "./handGlide"
import { GrabBounce, type GrabBounceTuning } from "./grabBounce"
import { StepWatch } from "./stepWatch"
import { DanglingHair } from "./danglingHair"
import type { DanglingTuning } from "./useDanglingTuning"
import { type BounceTuning, LandingBounce } from "./landingBounce"
import { type LegTuning, LegSolver } from "./legSolver"
import { boneNamed } from "./twoBoneSolve"

export type AnimatorInput = {
  grounded: boolean
  hanging: boolean
  upwardSpeed: number
  groundSpeed: number
  reaching: boolean
  hands: HandTargets
  floorHeight: number
  carry: CarryInput
}

export type AnimatorTuning = BounceTuning &
  CarryTuning &
  GrabBounceTuning &
  LeanTuning &
  LegTuning & {
    hatTail: DanglingTuning
    danglingHair: DanglingTuning
    reachTime: number
    swingInTime: number
    maxArmStretch: number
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

const NO_SHARE = 0

const MOSTLY = 0.5

const modelRoot = new Vector3()

const modelShift = new Vector3()

const underHands = new Vector3()

const parentTurn = new Quaternion()

const handsPivot = new Vector3()

export class PlayerAnimator {
  readonly mixer: AnimationMixer
  readonly carry: CarryAnimation
  private readonly model: Object3D
  phase: AnimatorPhase = "ground"
  private readonly idle: AnimationAction
  private readonly run: AnimationAction
  private readonly jump: AnimationAction
  private readonly fallIdle: AnimationAction
  private readonly hang: AnimationAction
  private jumpTime = 0
  private fallingFor = 0
  private landingFor = 0
  private groundWeight = 1
  private runWeight = 0
  private fallIdleWeight = 0
  private fallingSpeed = 0
  private legWeight = 1
  private hangWeight = 0
  private reachWeight = 0
  private heldShare = 0
  private readonly heldShift = new Vector3()
  private readonly heldFrom = new Vector3()
  private readonly shownAt = new Vector3()
  private readonly pose: ClipPose
  private readonly bounce = new LandingBounce()
  private readonly grabBounce = new GrabBounce()
  private readonly squash: BodySquash
  private readonly lean: BodyLean
  private readonly legs: LegSolver
  private readonly arms: ArmSolver
  private readonly glide = new HandGlide()
  private readonly steps: StepWatch
  private readonly hair: DanglingHair
  private readonly shares: BodyShares = {
    run: 0,
    ground: 1,
    walking: false,
    airborne: false,
  }

  constructor(model: Object3D, clips: AnimationClip[]) {
    this.mixer = new AnimationMixer(model)
    this.idle = this.mixer.clipAction(clipNamed(clips, CLIPS.idle))
    this.run = this.mixer.clipAction(clipNamed(clips, CLIPS.run))
    this.jump = this.mixer.clipAction(clipNamed(clips, CLIPS.jump))
    this.fallIdle = this.mixer.clipAction(clipNamed(clips, CLIPS.fallIdle))
    this.hang = this.mixer.clipAction(clipNamed(clips, CLIPS.hang))
    const head = boneNamed(model, HEAD_BONE)
    this.squash = new BodySquash(model, head)
    const hips = boneNamed(model, HIPS_BONE)
    this.lean = new BodyLean(
      model,
      hips,
      SPINE_BONES.map((name) => boneNamed(model, name)),
      head,
    )
    this.legs = new LegSolver(model, hips)
    this.carry = new CarryAnimation(model, clips, {
      hips,
      spine: [...SPINE_BONES, NECK_BONE].map((name) => boneNamed(model, name)),
      head,
      legs: this.legs,
    })
    this.arms = new ArmSolver(model)
    this.pose = new ClipPose(model)
    this.steps = new StepWatch(model)
    this.hair = new DanglingHair(model, head)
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
    const runTime = this.run.time
    this.pose.restore()
    this.advancePhase(input, tuning, seconds)
    this.easeWeights(input, tuning, seconds)
    this.applyWeights()
    this.jump.time = Math.min(this.jumpTime, this.jump.getClip().duration)
    this.run.setEffectiveTimeScale(
      runPlaybackRate(input.groundSpeed, tuning.cycleSpeed, tuning.maxPlaybackRate),
    )
    this.mixer.update(seconds)
    this.pose.remember()
    this.shapeBody(input, tuning, seconds)
    this.hair.update(!input.grounded && !input.hanging, tuning, seconds)
    if (!input.grounded) this.fallingSpeed = Math.max(-input.upwardSpeed, 0)
    this.steps.follow(
      {
        from: runTime,
        to: this.run.time,
        running: this.runWeight > MOSTLY && input.groundSpeed > tuning.minSpeed,
        grounded: input.grounded,
        speed: input.groundSpeed,
      },
      seconds,
    )
  }

  private shapeBody(input: AnimatorInput, tuning: AnimatorTuning, seconds: number) {
    const airborne = !input.grounded && !input.hanging
    this.legWeight = easeToward(
      this.legWeight,
      airborne ? tuning.legSolverInAir : tuning.keepFeetPlanted,
      tuning.legSolverBlendTime,
      seconds,
    )
    this.glide.follow(input.hands, this.reachWeight, tuning.reachTime, seconds)
    this.reachWeight = easeToward(
      this.reachWeight,
      input.hanging || input.reaching ? 1 : 0,
      tuning.reachTime,
      seconds,
    )
    this.hangFromHands(input, tuning, seconds)
    this.legs.capture()
    this.carry.pose(input.carry, this.sharesOf(input, tuning, airborne), tuning, seconds)
    this.legs.takePosed(this.carry.plantedShare)
    this.arms.capture()
    if (input.hanging) this.legs.standOn(input.floorHeight)
    this.lean.update(input.groundSpeed, airborne, tuning, seconds)
    this.lean.apply(tuning)
    this.carry.bend(tuning)
    this.legs.solve(this.legWeight, tuning, this.carry.longestLegStretch(tuning))
    this.arms.solve(this.glide.targets, this.reachWeight, tuning.maxArmStretch)
    this.squashBody(tuning, seconds)
    this.carry.hold(input.carry, tuning, seconds)
  }

  private sharesOf(input: AnimatorInput, tuning: AnimatorTuning, airborne: boolean) {
    this.shares.run = this.runWeight
    this.shares.ground = this.groundWeight * (1 - this.hangWeight)
    this.shares.walking = input.groundSpeed > tuning.minSpeed
    this.shares.airborne = airborne
    return this.shares
  }

  private hangFromHands(input: AnimatorInput, tuning: AnimatorTuning, seconds: number) {
    const { model } = this
    model.position.set(0, 0, 0)
    model.scale.set(1, 1, 1)
    model.updateWorldMatrix(true, true)
    model.getWorldPosition(modelRoot)
    if (input.hanging) {
      underHands.copy(modelRoot).y += this.arms.riseToHangFrom(input.hands, tuning.maxArmStretch)
      this.heldShift.lerpVectors(this.heldFrom, underHands, this.hangWeight).sub(modelRoot)
      this.heldShare = 1
    } else {
      this.heldShare = easeToward(this.heldShare, NO_SHARE, tuning.airBlendTime, seconds)
    }
    modelShift.copy(this.heldShift).multiplyScalar(this.heldShare)
    this.shownAt.copy(modelRoot).add(modelShift)
    if (model.parent) {
      modelShift.applyQuaternion(model.parent.getWorldQuaternion(parentTurn).invert())
    }
    model.position.copy(modelShift)
    model.updateWorldMatrix(false, true)
  }

  private squashBody(tuning: AnimatorTuning, seconds: number) {
    const fromFeet = this.bounce.squashAfter(seconds, tuning)
    const fromHands = this.grabBounce.squashAfter(seconds, tuning)
    if (fromHands !== 0) this.model.worldToLocal(this.arms.betweenHands(handsPivot))
    this.squash.apply(fromFeet, fromHands, handsPivot)
  }

  private advancePhase(input: AnimatorInput, tuning: AnimatorTuning, seconds: number) {
    const airborne = !input.grounded && !input.hanging
    if (input.hanging) return this.hold(tuning)
    if (this.phase === "hang") this.grabBounce.release()
    if (this.phase === "ground" || this.phase === "land" || this.phase === "hang") {
      if (airborne) return this.leaveGround(input, tuning)
    }
    if (input.grounded && this.isInAir()) return this.touchDown(tuning)
    if (this.phase === "rise") return this.rise(input, tuning, seconds)
    if (this.phase === "peak") return this.passPeak(tuning, seconds)
    if (this.phase === "fall") return this.fall(input, seconds)
    if (this.phase === "land") return this.land(input, tuning, seconds)
  }

  private hold(tuning: AnimatorTuning) {
    if (this.phase === "hang") return
    this.grabBounce.grab(this.fallingSpeed, tuning)
    this.hang.time = 0
    this.heldFrom.copy(this.shownAt)
    this.enter("hang", JUMP_MARKS.falling)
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
    const holding = this.phase === "hang"
    this.hangWeight = easeToward(
      this.hangWeight,
      holding ? 1 : 0,
      holding ? tuning.swingInTime : tuning.airBlendTime,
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
    const free = 1 - this.hangWeight
    const ground = free * this.groundWeight
    const air = free * (1 - this.groundWeight)
    this.idle.setEffectiveWeight(ground * (1 - this.runWeight))
    this.run.setEffectiveWeight(ground * this.runWeight)
    this.jump.setEffectiveWeight(air * (1 - this.fallIdleWeight))
    this.fallIdle.setEffectiveWeight(air * this.fallIdleWeight)
    this.hang.setEffectiveWeight(this.hangWeight)
  }

  private actions() {
    return [this.idle, this.run, this.jump, this.fallIdle, this.hang]
  }
}

export function runPlaybackRate(speed: number, cycleSpeed: number, maxRate: number) {
  return Math.min(speed / cycleSpeed, maxRate)
}

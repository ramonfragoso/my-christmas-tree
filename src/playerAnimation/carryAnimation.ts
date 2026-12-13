import { type AnimationClip, MathUtils, type Object3D, Quaternion, Vector3 } from "three"
import { type CarryLagTuning, CarryLag } from "@/carry/carryLag"
import { carryLine, lowestHeightClearOf, spotClearOf } from "@/carry/cupSpot"
import { CarrySway } from "@/carry/carrySway"
import { CarryArms, type CuppedHands } from "./carryArms"
import { ClipPose } from "./clipPose"
import { CHEST_BONE, clipNamed, CLIPS, POSE_MARKS } from "./clips"
import { easeToward } from "./easing"
import { type HeadClearance, measureHeadClearance } from "./headClearance"
import type { LegSolver } from "./legSolver"
import { rotationInModel } from "./modelSpace"
import { PoleBend } from "./poleBend"
import { type ClipMoment, poseBonesAt, PoseLayer } from "./poseLayers"
import { stretchAtLetGo, ThrowWhip, type WhipTuning } from "./throwWhip"
import { boneNamed } from "./twoBoneSolve"

export type CarryInput = {
  carrying: boolean
  gripRadius: number
  aiming: boolean
  charge: number
  snapping: boolean
  thrownCharge: number
}

export type BodyShares = {
  run: number
  ground: number
  walking: boolean
  airborne: boolean
}

export type CarryTuning = {
  blendTime: number
  carry: CuppedHands &
    CarryLagTuning & {
      roomOverHair: number
      letGoTime: number
      longestLegStretch: number
      swayTime: number
    }
  aimPose: { aimPoseTime: number }
  chargeBend: { fullBend: number; fullStretch: number; legsShare: number }
  throwWhip: WhipTuning
}

export type CarryBody = {
  hips: Object3D
  spine: Object3D[]
  head: Object3D
  legs: LegSolver
}

type LetGoPose = { chest: Vector3; hands: Vector3; head: Vector3 }

const RIGHT = new Vector3(1, 0, 0)

const REACH_SEARCH_STEPS = 5

const NOT_MEASURED = -1

const sideways = new Vector3()

const chestAt = new Vector3()

const handsAt = new Vector3()

const headAt = new Vector3()

const line = new Vector3()

const spot = new Vector3()

const center = new Vector3()

const feet = new Vector3()

const hipsTurn = new Quaternion()

const backToAimed = new Quaternion()

const partWay = new Quaternion()

export class CarryAnimation {
  readonly cupCenter = new Vector3()
  readonly letGoPoint = new Vector3()
  holding = false
  letGo = false
  private readonly carryStanding: PoseLayer
  private readonly carryRunning: PoseLayer
  private readonly aim: PoseLayer
  private readonly thrownForward: PoseLayer
  private readonly standing: ClipMoment
  private readonly clearance: HeadClearance
  private readonly chest: Object3D
  private readonly arms: CarryArms
  private readonly pole: PoleBend
  private readonly whip = new ThrowWhip()
  private readonly lag = new CarryLag()
  private readonly sway = new CarrySway()
  private readonly letGoPose: LetGoPose = {
    chest: new Vector3(),
    hands: new Vector3(),
    head: new Vector3(),
  }
  private readonly aimedHipsTurn = new Quaternion()
  private letGoMeasuredAt = NOT_MEASURED
  private carryWeight = 0
  private aimWeight = 0
  private bendShown = 0
  private planted = 0
  private wasSnapping = false

  constructor(
    private readonly model: Object3D,
    clips: AnimationClip[],
    private readonly body: CarryBody,
  ) {
    const posed = POSE_MARKS.posed
    this.standing = { clip: clipNamed(clips, CLIPS.idle), time: posed }
    const running = { clip: clipNamed(clips, CLIPS.run), time: posed }
    const aiming = clipNamed(clips, CLIPS.aimInitial)
    this.carryStanding = new PoseLayer(
      model,
      { clip: clipNamed(clips, CLIPS.ballIdle), time: posed },
      this.standing,
    )
    this.carryRunning = new PoseLayer(
      model,
      { clip: clipNamed(clips, CLIPS.ballRun), time: posed },
      running,
    )
    this.aim = new PoseLayer(model, { clip: aiming, time: posed }, this.standing)
    this.thrownForward = new PoseLayer(
      model,
      { clip: aiming, time: POSE_MARKS.thrownForward },
      this.standing,
    )
    this.clearance = measureHeadClearance(model, body.head)
    this.chest = boneNamed(model, CHEST_BONE)
    this.arms = new CarryArms(model, this.chest)
    this.pole = new PoleBend(model, {
      hips: body.hips,
      spine: body.spine,
      head: body.head,
      legs: body.legs.limbs(),
    })
    this.measureAimedHips()
  }

  pose(input: CarryInput, shares: BodyShares, tuning: CarryTuning, seconds: number) {
    this.carryWeight = input.carrying
      ? 1
      : easeToward(this.carryWeight, 0, tuning.carry.letGoTime, seconds)
    const aims = input.carrying && (input.aiming || input.snapping)
    this.aimWeight = easeToward(this.aimWeight, aims ? 1 : 0, tuning.aimPose.aimPoseTime, seconds)
    this.advanceWhip(input, shares, tuning, seconds)
    this.followCharge(input, tuning.aimPose.aimPoseTime, seconds)
    const forward = this.whip.forward
    const forwardShare = MathUtils.clamp(forward, 0, 1)
    const aimed = this.aimWeight * (1 - forwardShare)
    const carried = this.carryWeight * Math.max(1 - aimed - forwardShare, 0)
    const moving = shares.run * shares.ground
    this.planted = (1 - shares.run) * shares.ground
    this.carryStanding.apply(carried * (1 - moving), carried * (1 - moving))
    this.carryRunning.apply(carried * moving, carried * moving)
    this.aim.apply(aimed * this.planted, aimed * this.planted)
    this.thrownForward.apply(forward * this.planted, forward * this.planted)
    this.aimTorsoOverLegs(aimed, forward, 1 - this.planted)
    this.holdArmsUp(moving)
    this.thrownForward.holdArms(forward)
  }

  get plantedShare() {
    return this.planted
  }

  longestLegStretch(tuning: CarryTuning) {
    return MathUtils.lerp(1, tuning.carry.longestLegStretch, this.carryWeight)
  }

  bend(tuning: CarryTuning) {
    const { fullBend, fullStretch, legsShare } = tuning.chargeBend
    this.pole.apply(
      {
        angle: MathUtils.degToRad(fullBend) * this.bendShown,
        legsShare,
        stretch:
          MathUtils.lerp(1, fullStretch, this.bendShown) * this.whip.stretch(tuning.throwWhip),
        planted: this.planted,
      },
      this.body.legs.betweenAnkles(feet),
    )
  }

  hold(input: CarryInput, tuning: CarryTuning, seconds: number) {
    const { model, arms } = this
    const { carry } = tuning
    this.measureLetGo(tuning.throwWhip.letGoAt)
    model.updateWorldMatrix(true, true)
    this.holding = input.carrying
    if (!this.holding) {
      this.lag.rest()
      this.sway.rest()
      arms.recallFromChest()
      arms.hold(this.carryWeight, carry)
      return
    }
    const reach = this.clearance.reach + input.gripRadius
    sideways.copy(RIGHT).transformDirection(model.matrixWorld)
    this.chest.getWorldPosition(chestAt)
    this.body.head.localToWorld(headAt.copy(this.clearance.center))
    carryLine(chestAt, arms.betweenWrists(handsAt), sideways, line)
    spotClearOf(headAt, reach + carry.roomOverHair, chestAt, line, spot)
    if (input.snapping) this.followRigidly()
    this.steadyBesidePlayer(center.copy(spot), carry.swayTime, seconds)
    center.y = this.lag.follow(spot.y, seconds, carry)
    const lowest = Math.max(
      spot.y - carry.roomOverHair,
      lowestHeightClearOf(headAt, reach, spot.y, center),
    )
    if (center.y < lowest) center.y = this.lag.stopAt(lowest)
    arms.cup(center, input.gripRadius, line, sideways, carry)
    if (center.y > spot.y && arms.stretchNeeded() > carry.longestArmStretch) {
      center.y = this.lag.stopAt(this.highestInReach(input.gripRadius, carry))
      arms.cup(center, input.gripRadius, line, sideways, carry)
    }
    arms.hold(1, carry)
    arms.keepOnChest()
    this.cupCenter.copy(center)
    const stretched = stretchAtLetGo(input.charge, tuning.throwWhip)
    this.predictLetGo(reach + carry.roomOverHair, MathUtils.lerp(1, stretched, this.planted))
  }

  private aimTorsoOverLegs(aimed: number, forward: number, legsOwnShare: number) {
    if (legsOwnShare <= 0) return
    this.aim.settleTorso(aimed * legsOwnShare)
    this.thrownForward.settleTorso(forward * legsOwnShare)
    const share = (aimed + MathUtils.clamp(forward, 0, 1)) * legsOwnShare
    if (share <= 0) return
    rotationInModel(this.body.hips, this.model, hipsTurn)
    backToAimed.copy(hipsTurn).invert().multiply(this.aimedHipsTurn)
    this.body.spine[0].quaternion.premultiply(partWay.identity().slerp(backToAimed, share))
  }

  private measureAimedHips() {
    const shown = new ClipPose(this.model)
    poseBonesAt(this.model, this.standing)
    this.aim.apply(1, 1)
    rotationInModel(this.body.hips, this.model, this.aimedHipsTurn)
    shown.restore()
  }

  private followRigidly() {
    this.lag.rest()
    this.sway.rest()
  }

  private steadyBesidePlayer(cup: Vector3, swayTime: number, seconds: number) {
    const beside = this.model.parent ?? this.model
    beside.worldToLocal(cup)
    this.sway.steady(cup, swayTime, seconds)
    return beside.localToWorld(cup)
  }

  private holdArmsUp(moving: number) {
    const aimed = this.aimWeight
    const carried = this.carryWeight * (1 - aimed)
    const running = carried * moving
    this.carryStanding.holdArms(shareOf(carried - running, 1 - aimed - running))
    this.carryRunning.holdArms(shareOf(running, 1 - aimed))
    this.aim.holdArms(aimed)
  }

  private advanceWhip(input: CarryInput, shares: BodyShares, tuning: CarryTuning, seconds: number) {
    const { whip } = this
    if (input.snapping && !this.wasSnapping) whip.throwFrom(input.thrownCharge, tuning.throwWhip)
    this.wasSnapping = input.snapping
    if (shares.walking || shares.airborne || input.carrying) whip.cut()
    const wasInHand = whip.inHand
    whip.advance(seconds, tuning.throwWhip, tuning.blendTime)
    this.letGo = wasInHand && !whip.inHand
  }

  private followCharge(input: CarryInput, backTime: number, seconds: number) {
    if (this.whip.snapping) {
      this.bendShown = this.whip.bend
      return
    }
    const charged = input.carrying && input.aiming ? input.charge : 0
    this.bendShown =
      charged >= this.bendShown ? charged : easeToward(this.bendShown, charged, backTime, seconds)
  }

  private highestInReach(radius: number, carry: CarryTuning["carry"]) {
    let inReach = spot.y
    let tooHigh = center.y
    for (let step = 0; step < REACH_SEARCH_STEPS; step++) {
      center.y = (inReach + tooHigh) / 2
      this.arms.cup(center, radius, line, sideways, carry)
      if (this.arms.stretchNeeded() > carry.longestArmStretch) tooHigh = center.y
      else inReach = center.y
    }
    return inReach
  }

  private measureLetGo(letGoAt: number) {
    if (letGoAt === this.letGoMeasuredAt) return
    this.letGoMeasuredAt = letGoAt
    const { model, letGoPose } = this
    const shown = new ClipPose(model)
    poseBonesAt(model, this.standing)
    this.aim.apply(1 - letGoAt, 1 - letGoAt)
    this.thrownForward.apply(letGoAt, letGoAt)
    this.aim.holdArms(1)
    this.thrownForward.holdArms(letGoAt)
    model.updateMatrixWorld(true)
    model.worldToLocal(this.chest.getWorldPosition(letGoPose.chest))
    model.worldToLocal(this.arms.betweenWrists(letGoPose.hands))
    model.worldToLocal(this.body.head.localToWorld(letGoPose.head.copy(this.clearance.center)))
    shown.restore()
  }

  private predictLetGo(clearance: number, stretch: number) {
    const { model, letGoPose } = this
    model.localToWorld(chestAt.copy(letGoPose.chest).multiplyScalar(stretch))
    model.localToWorld(handsAt.copy(letGoPose.hands).multiplyScalar(stretch))
    model.localToWorld(headAt.copy(letGoPose.head).multiplyScalar(stretch))
    carryLine(chestAt, handsAt, sideways, line)
    spotClearOf(headAt, clearance, chestAt, line, this.letGoPoint)
  }
}

function shareOf(weight: number, whole: number) {
  return whole > 0 ? weight / whole : 0
}

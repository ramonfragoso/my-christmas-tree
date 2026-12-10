import { MathUtils, type Object3D, Quaternion, Vector3 } from "three"
import { ARM_BONES, ELBOWS_OUT } from "./armSolver"
import { aimBone, type Limb, limbOf, measureLimb, solveLimb } from "./twoBoneSolve"

export type CuppedHands = {
  contactHeight: number
  handWrap: number
  longestArmStretch: number
}

type CarryArm = Limb & {
  side: number
  elbowOut: Vector3
  wrist: Vector3
  lie: Vector3
  keptWrist: Vector3
  keptLie: Vector3
}

const SIDES = [-1, 1]

const HAND_LENGTH = 0.27

const HAND_OFF_BALL = 0.03

const STRAIGHTEST_ARM = 0.98

const SOLVER_PASSES = 2

const QUARTER_TURN = Math.PI / 2

const ALONG_HAND = new Vector3(0, 1, 0)

const modelTurn = new Quaternion()

const chestTurn = new Quaternion()

const elbowOut = new Vector3()

const tip = new Vector3()

const elbowAt = new Vector3()

const wristAt = new Vector3()

const handLies = new Vector3()

const handWanted = new Vector3()

export class CarryArms {
  private readonly arms: CarryArm[]

  constructor(
    private readonly model: Object3D,
    private readonly chest: Object3D,
  ) {
    this.arms = ARM_BONES.map((bones, index) => ({
      ...limbOf(model, bones),
      side: SIDES[index],
      elbowOut: ELBOWS_OUT[index],
      wrist: new Vector3(),
      lie: new Vector3(),
      keptWrist: new Vector3(),
      keptLie: new Vector3(),
    }))
  }

  betweenWrists(target: Vector3) {
    target.set(0, 0, 0)
    for (const arm of this.arms) target.add(arm.end.getWorldPosition(wristAt))
    return target.divideScalar(this.arms.length)
  }

  cup(center: Vector3, radius: number, line: Vector3, sideways: Vector3, hands: CuppedHands) {
    const touching = radius + HAND_OFF_BALL
    const halfHand = HAND_LENGTH / 2
    const out = MathUtils.lerp(touching, Math.hypot(touching, halfHand), hands.handWrap)
    const wristAround = hands.contactHeight * QUARTER_TURN
    const tipAround = wristAround + 2 * Math.atan(halfHand / touching)
    for (const arm of this.arms) {
      onBall(arm.wrist, center, out, wristAround, line, sideways, arm.side)
      onBall(tip, center, out, tipAround, line, sideways, arm.side)
      arm.lie.subVectors(tip, arm.wrist).normalize()
    }
  }

  stretchNeeded() {
    let stretch = 0
    for (const arm of this.arms) {
      const { reach, length } = measureLimb(arm, arm.wrist)
      stretch = Math.max(stretch, reach / (length * STRAIGHTEST_ARM))
    }
    return stretch
  }

  hold(weight: number, hands: CuppedHands) {
    if (weight <= 0) return
    this.model.getWorldQuaternion(modelTurn)
    for (const arm of this.arms) {
      this.stretch(arm, weight, hands.longestArmStretch)
      elbowOut.copy(arm.elbowOut).applyQuaternion(modelTurn)
      for (let pass = 0; pass < SOLVER_PASSES; pass++) {
        solveLimb(arm, arm.wrist, weight, STRAIGHTEST_ARM, elbowOut)
      }
      this.layHand(arm, weight, hands.handWrap)
    }
  }

  keepOnChest() {
    this.chest.getWorldQuaternion(chestTurn).invert()
    for (const arm of this.arms) {
      this.chest.worldToLocal(arm.keptWrist.copy(arm.wrist))
      arm.keptLie.copy(arm.lie).applyQuaternion(chestTurn)
    }
  }

  recallFromChest() {
    this.chest.getWorldQuaternion(chestTurn)
    for (const arm of this.arms) {
      this.chest.localToWorld(arm.wrist.copy(arm.keptWrist))
      arm.lie.copy(arm.keptLie).applyQuaternion(chestTurn)
    }
  }

  private stretch(arm: CarryArm, weight: number, longest: number) {
    const { reach, length } = measureLimb(arm, arm.wrist)
    const needed = MathUtils.clamp(reach / (length * STRAIGHTEST_ARM), 1, longest)
    const shown = MathUtils.lerp(1, needed, weight)
    arm.lower.position.multiplyScalar(shown)
    arm.end.position.multiplyScalar(shown)
    arm.upper.updateWorldMatrix(false, true)
  }

  private layHand(arm: CarryArm, weight: number, wrap: number) {
    arm.lower.getWorldPosition(elbowAt)
    arm.end.getWorldPosition(wristAt)
    handWanted.subVectors(wristAt, elbowAt).normalize().lerp(arm.lie, wrap).normalize()
    handLies.copy(ALONG_HAND).transformDirection(arm.end.matrixWorld)
    aimBone(arm.end, handLies, handWanted, weight)
    arm.end.updateWorldMatrix(false, true)
  }
}

function onBall(
  target: Vector3,
  center: Vector3,
  distance: number,
  around: number,
  line: Vector3,
  sideways: Vector3,
  side: number,
) {
  return target
    .copy(center)
    .addScaledVector(line, -Math.cos(around) * distance)
    .addScaledVector(sideways, Math.sin(around) * distance * side)
}

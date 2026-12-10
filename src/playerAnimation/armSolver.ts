import { type Object3D, Quaternion, Vector3 } from "three"
import { type Limb, limbOf, measureLimb, solveLimb } from "./twoBoneSolve"

export const ARM_BONES = [
  ["mixamorigLeftArm", "mixamorigLeftForeArm", "mixamorigLeftHand"],
  ["mixamorigRightArm", "mixamorigRightForeArm", "mixamorigRightHand"],
] as const

export const ELBOWS_OUT = [new Vector3(-1, -0.3, 0.3), new Vector3(1, -0.3, 0.3)]

const modelTurn = new Quaternion()

const elbowOut = new Vector3()

const shoulder = new Vector3()

const wrist = new Vector3()

const forearmTurn = new Quaternion()

const settledHand = new Quaternion()

export type HandTargets = readonly [Vector3, Vector3]

export class ArmSolver {
  private readonly arms: Limb[]
  private readonly handTurns: Quaternion[]

  constructor(private readonly model: Object3D) {
    this.arms = ARM_BONES.map((bones) => limbOf(model, bones))
    this.handTurns = this.arms.map(() => new Quaternion())
  }

  capture() {
    this.arms.forEach((arm, index) => arm.end.getWorldQuaternion(this.handTurns[index]))
  }

  riseToHangFrom(targets: HandTargets, maxStretch: number) {
    let rise = -Infinity
    this.arms.forEach((arm, index) => {
      const target = targets[index]
      const { extent, length } = measureLimb(arm, target)
      arm.upper.getWorldPosition(shoulder)
      const armReach = Math.min(extent, length * maxStretch)
      const sideways = Math.hypot(target.x - shoulder.x, target.z - shoulder.z)
      const below = Math.sqrt(Math.max(armReach ** 2 - sideways ** 2, 0))
      rise = Math.max(rise, target.y - below - shoulder.y)
    })
    return rise
  }

  solve(targets: HandTargets, weight: number, maxStretch: number) {
    if (weight <= 0) return
    this.model.getWorldQuaternion(modelTurn)
    this.arms.forEach((arm, index) => {
      elbowOut.copy(ELBOWS_OUT[index]).applyQuaternion(modelTurn)
      solveLimb(arm, targets[index], weight, maxStretch, elbowOut)
      arm.lower.getWorldQuaternion(forearmTurn)
      settledHand.copy(forearmTurn).invert().multiply(this.handTurns[index])
      arm.end.quaternion.slerp(settledHand, weight)
      arm.end.updateWorldMatrix(false, true)
    })
  }

  betweenHands(target: Vector3) {
    target.set(0, 0, 0)
    for (const arm of this.arms) target.add(arm.end.getWorldPosition(wrist))
    return target.divideScalar(this.arms.length)
  }
}

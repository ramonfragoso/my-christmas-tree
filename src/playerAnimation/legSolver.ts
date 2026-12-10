import { Matrix3, type Object3D, Quaternion, Vector3 } from "three"
import { type Limb, limbOf, measureLimb, solveLimb } from "./twoBoneSolve"

export type LegTuning = {
  keepFeetPlanted: number
  legSolverInAir: number
  legSolverBlendTime: number
  maxLegStretch: number
}

const LEG_BONES = [
  ["mixamorigLeftUpLeg", "mixamorigLeftLeg", "mixamorigLeftFoot"],
  ["mixamorigRightUpLeg", "mixamorigRightLeg", "mixamorigRightFoot"],
] as const

const SOLVER_PASSES = 2

const NO_STRETCH = 1

const UP = new Vector3(0, 1, 0)

const MODEL_FORWARD = new Vector3(0, 0, -1)

const modelTurn = new Quaternion()

type Leg = Limb & {
  ankleTarget: Vector3
  footTurn: Quaternion
}

const forward = new Vector3()

const ankle = new Vector3()

const origin = new Vector3()

const parentAxes = new Matrix3()

const parentTurn = new Quaternion()

const settledFoot = new Quaternion()

const lift = new Vector3()

export class LegSolver {
  private readonly legs: Leg[]
  private readonly ankleHeight: number

  constructor(
    private readonly model: Object3D,
    private readonly hips: Object3D,
  ) {
    this.legs = LEG_BONES.map((bones) => ({
      ...limbOf(model, bones),
      ankleTarget: new Vector3(),
      footTurn: new Quaternion(),
    }))
    model.updateMatrixWorld(true)
    const floor = model.getWorldPosition(origin).y
    this.ankleHeight = Math.min(
      ...this.legs.map((leg) => leg.end.getWorldPosition(ankle).y - floor),
    )
  }

  capture() {
    for (const leg of this.legs) {
      leg.end.getWorldPosition(leg.ankleTarget)
      leg.end.getWorldQuaternion(leg.footTurn)
    }
  }

  takePosed(share: number) {
    if (share <= 0) return
    for (const leg of this.legs) {
      leg.ankleTarget.lerp(leg.end.getWorldPosition(ankle), share)
      leg.footTurn.slerp(leg.end.getWorldQuaternion(settledFoot), share)
    }
  }

  limbs(): readonly Limb[] {
    return this.legs
  }

  betweenAnkles(target: Vector3) {
    target.set(0, 0, 0)
    for (const leg of this.legs) target.add(leg.ankleTarget)
    return target.divideScalar(this.legs.length)
  }

  standOn(floorHeight: number) {
    const lowestAnkle = floorHeight + this.ankleHeight
    for (const leg of this.legs) leg.ankleTarget.y = Math.max(leg.ankleTarget.y, lowestAnkle)
  }

  solve(weight: number, tuning: LegTuning, longestStretch = NO_STRETCH) {
    if (weight <= 0) return
    this.hips.updateWorldMatrix(true, true)
    if (longestStretch > NO_STRETCH) this.stretchToReach(weight, tuning, longestStretch)
    this.lowerHipsToReach(weight, tuning)
    this.model.getWorldQuaternion(modelTurn)
    forward.copy(MODEL_FORWARD).applyQuaternion(modelTurn)
    for (let pass = 0; pass < SOLVER_PASSES; pass++) {
      for (const leg of this.legs) this.solveLeg(leg, weight, tuning)
    }
  }

  private stretchToReach(weight: number, tuning: LegTuning, longest: number) {
    for (const leg of this.legs) {
      const { reach, length } = measureLimb(leg, leg.ankleTarget)
      const needed = Math.min(reach / (length * tuning.maxLegStretch), longest)
      if (needed <= NO_STRETCH) continue
      const shown = 1 + (needed - 1) * weight
      leg.lower.position.multiplyScalar(shown)
      leg.end.position.multiplyScalar(shown)
    }
    this.hips.updateWorldMatrix(false, true)
  }

  private lowerHipsToReach(weight: number, tuning: LegTuning) {
    let drop = 0
    for (const leg of this.legs) {
      const { reach, length } = measureLimb(leg, leg.ankleTarget)
      drop = Math.max(drop, reach - length * tuning.maxLegStretch)
    }
    if (drop <= 0 || !this.hips.parent) return
    lift.copy(UP).multiplyScalar(-drop * weight)
    lift.applyMatrix3(parentAxes.setFromMatrix4(this.hips.parent.matrixWorld).invert())
    this.hips.position.add(lift)
    this.hips.updateWorldMatrix(false, true)
  }

  private solveLeg(leg: Leg, weight: number, tuning: LegTuning) {
    solveLimb(leg, leg.ankleTarget, weight, tuning.maxLegStretch, forward)
    leg.lower.getWorldQuaternion(parentTurn)
    settledFoot.copy(parentTurn).invert().multiply(leg.footTurn)
    leg.end.quaternion.slerp(settledFoot, weight)
    leg.end.updateWorldMatrix(false, true)
  }
}

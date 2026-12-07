import { Matrix3, type Object3D, Quaternion, Vector3 } from "three"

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

const SHORTEST_REACH = 1e-4

const STRAIGHT_KNEE_EPSILON = 1e-8

const UP = new Vector3(0, 1, 0)

const MODEL_FORWARD = new Vector3(0, 0, -1)

const modelTurn = new Quaternion()

type Leg = {
  thigh: Object3D
  shin: Object3D
  foot: Object3D
  ankleTarget: Vector3
  footTurn: Quaternion
}

const hipJoint = new Vector3()

const knee = new Vector3()

const ankle = new Vector3()

const toTarget = new Vector3()

const bend = new Vector3()

const solvedKnee = new Vector3()

const reachedAnkle = new Vector3()

const from = new Vector3()

const to = new Vector3()

const parentAxes = new Matrix3()

const delta = new Quaternion()

const partial = new Quaternion()

const parentTurn = new Quaternion()

const settledFoot = new Quaternion()

const identity = new Quaternion()

const lift = new Vector3()

export class LegSolver {
  private readonly legs: Leg[]

  constructor(
    private readonly model: Object3D,
    private readonly hips: Object3D,
  ) {
    this.legs = LEG_BONES.map(([thigh, shin, foot]) => ({
      thigh: boneNamed(model, thigh),
      shin: boneNamed(model, shin),
      foot: boneNamed(model, foot),
      ankleTarget: new Vector3(),
      footTurn: new Quaternion(),
    }))
  }

  capture() {
    for (const leg of this.legs) {
      leg.foot.getWorldPosition(leg.ankleTarget)
      leg.foot.getWorldQuaternion(leg.footTurn)
    }
  }

  solve(weight: number, tuning: LegTuning) {
    if (weight <= 0) return
    this.hips.updateWorldMatrix(true, true)
    this.lowerHipsToReach(weight, tuning)
    for (let pass = 0; pass < SOLVER_PASSES; pass++) {
      for (const leg of this.legs) this.solveLeg(leg, weight, tuning)
    }
  }

  private bendForward(along: Vector3) {
    this.model.getWorldQuaternion(modelTurn)
    bend.copy(MODEL_FORWARD).applyQuaternion(modelTurn)
    bend.addScaledVector(along, -bend.dot(along))
  }

  private lowerHipsToReach(weight: number, tuning: LegTuning) {
    let drop = 0
    for (const leg of this.legs) {
      const { reach, length } = measure(leg)
      drop = Math.max(drop, reach - length * tuning.maxLegStretch)
    }
    if (drop <= 0 || !this.hips.parent) return
    lift.copy(UP).multiplyScalar(-drop * weight)
    lift.applyMatrix3(parentAxes.setFromMatrix4(this.hips.parent.matrixWorld).invert())
    this.hips.position.add(lift)
    this.hips.updateWorldMatrix(false, true)
  }

  private solveLeg(leg: Leg, weight: number, tuning: LegTuning) {
    const { thighLength, shinLength } = measure(leg)
    toTarget.subVectors(leg.ankleTarget, hipJoint)
    const reach = Math.min(
      Math.max(toTarget.length(), SHORTEST_REACH),
      (thighLength + shinLength) * tuning.maxLegStretch,
    )
    toTarget.normalize()
    const cosine = clampUnit(
      (thighLength ** 2 + reach ** 2 - shinLength ** 2) / (2 * thighLength * reach),
    )
    bend.subVectors(knee, hipJoint)
    bend.addScaledVector(toTarget, -bend.dot(toTarget))
    if (bend.lengthSq() < STRAIGHT_KNEE_EPSILON) this.bendForward(toTarget)
    bend.normalize()
    solvedKnee
      .copy(hipJoint)
      .addScaledVector(toTarget, thighLength * cosine)
      .addScaledVector(bend, thighLength * Math.sqrt(1 - cosine * cosine))
    aim(leg.thigh, from.subVectors(knee, hipJoint), to.subVectors(solvedKnee, hipJoint), weight)
    leg.thigh.updateWorldMatrix(false, true)
    leg.shin.getWorldPosition(knee)
    leg.foot.getWorldPosition(ankle)
    reachedAnkle.copy(hipJoint).addScaledVector(toTarget, reach)
    aim(leg.shin, from.subVectors(ankle, knee), to.subVectors(reachedAnkle, knee), weight)
    leg.shin.updateWorldMatrix(false, true)
    leg.shin.getWorldQuaternion(parentTurn)
    settledFoot.copy(parentTurn).invert().multiply(leg.footTurn)
    leg.foot.quaternion.slerp(settledFoot, weight)
    leg.foot.updateWorldMatrix(false, true)
  }
}

function measure(leg: Leg) {
  leg.thigh.getWorldPosition(hipJoint)
  leg.shin.getWorldPosition(knee)
  leg.foot.getWorldPosition(ankle)
  const thighLength = hipJoint.distanceTo(knee)
  const shinLength = knee.distanceTo(ankle)
  return {
    thighLength,
    shinLength,
    length: thighLength + shinLength,
    reach: hipJoint.distanceTo(leg.ankleTarget),
  }
}

function aim(bone: Object3D, current: Vector3, wanted: Vector3, weight: number) {
  if (!bone.parent) return
  parentAxes.setFromMatrix4(bone.parent.matrixWorld).invert()
  current.applyMatrix3(parentAxes).normalize()
  wanted.applyMatrix3(parentAxes).normalize()
  delta.setFromUnitVectors(current, wanted)
  partial.copy(identity).slerp(delta, weight)
  bone.quaternion.premultiply(partial)
}

function clampUnit(value: number) {
  return Math.min(Math.max(value, -1), 1)
}

function boneNamed(model: Object3D, name: string) {
  const bone = model.getObjectByName(name)
  if (!bone) throw new Error(`The Player Model has no "${name}" bone; export it again`)
  return bone
}

import { type Object3D, Vector3 } from "three"
import { rotateInModel } from "./modelSpace"
import type { Limb } from "./twoBoneSolve"

export type PoleShape = {
  angle: number
  legsShare: number
  stretch: number
  planted: number
}

export type PoleBody = {
  hips: Object3D
  spine: Object3D[]
  head: Object3D
  legs: readonly Limb[]
}

const RIGHT = new Vector3(1, 0, 0)

const sideways = new Vector3()

const hipsAt = new Vector3()

export class PoleBend {
  constructor(
    private readonly model: Object3D,
    private readonly body: PoleBody,
  ) {}

  apply({ angle, legsShare, stretch, planted }: PoleShape, feet: Vector3) {
    if (angle === 0 && stretch === 1) return
    const { hips, spine, head } = this.body
    const atAnkles = angle * legsShare * planted
    const perJoint = (angle * (1 - legsShare)) / (spine.length + 1)
    this.leanFromFeet(atAnkles, 1 + (stretch - 1) * planted, feet)
    rotateInModel(hips, this.model, RIGHT, atAnkles + perJoint)
    for (const bone of spine) {
      rotateInModel(bone, this.model, RIGHT, perJoint)
      bone.position.multiplyScalar(stretch)
    }
    head.position.multiplyScalar(stretch)
    hips.updateWorldMatrix(false, true)
  }

  private leanFromFeet(angle: number, stretch: number, feet: Vector3) {
    const { hips, legs } = this.body
    if ((angle === 0 && stretch === 1) || !hips.parent) return
    sideways.copy(RIGHT).transformDirection(this.model.matrixWorld)
    hips
      .getWorldPosition(hipsAt)
      .sub(feet)
      .applyAxisAngle(sideways, angle)
      .multiplyScalar(stretch)
      .add(feet)
    hips.position.copy(hips.parent.worldToLocal(hipsAt))
    for (const leg of legs) {
      leg.lower.position.multiplyScalar(stretch)
      leg.end.position.multiplyScalar(stretch)
    }
  }
}

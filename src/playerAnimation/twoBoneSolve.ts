import { Matrix3, type Object3D, Quaternion, Vector3 } from "three"

export type Limb = { upper: Object3D; lower: Object3D; end: Object3D }

const SHORTEST_REACH = 1e-4

const STRAIGHT_EPSILON = 1e-8

const root = new Vector3()

const joint = new Vector3()

const tip = new Vector3()

const toTarget = new Vector3()

const bend = new Vector3()

const solvedJoint = new Vector3()

const reachedTip = new Vector3()

const from = new Vector3()

const to = new Vector3()

const parentAxes = new Matrix3()

const delta = new Quaternion()

const partial = new Quaternion()

const identity = new Quaternion()

export function limbOf(model: Object3D, [upper, lower, end]: readonly [string, string, string]) {
  return {
    upper: boneNamed(model, upper),
    lower: boneNamed(model, lower),
    end: boneNamed(model, end),
  }
}

export function measureLimb(limb: Limb, target: Vector3) {
  limb.upper.getWorldPosition(root)
  limb.lower.getWorldPosition(joint)
  limb.end.getWorldPosition(tip)
  const upperLength = root.distanceTo(joint)
  const lowerLength = joint.distanceTo(tip)
  return {
    upperLength,
    lowerLength,
    length: upperLength + lowerLength,
    reach: root.distanceTo(target),
    extent: root.distanceTo(tip),
  }
}

export function solveLimb(
  limb: Limb,
  target: Vector3,
  weight: number,
  maxStretch: number,
  bendWhenStraight: Vector3,
) {
  const { upperLength, lowerLength } = measureLimb(limb, target)
  toTarget.subVectors(target, root)
  const reach = Math.min(
    Math.max(toTarget.length(), SHORTEST_REACH),
    (upperLength + lowerLength) * maxStretch,
  )
  toTarget.normalize()
  const cosine = clampUnit(
    (upperLength ** 2 + reach ** 2 - lowerLength ** 2) / (2 * upperLength * reach),
  )
  bend.subVectors(joint, root)
  bend.addScaledVector(toTarget, -bend.dot(toTarget))
  if (bend.lengthSq() < STRAIGHT_EPSILON) {
    bend.copy(bendWhenStraight).addScaledVector(toTarget, -bendWhenStraight.dot(toTarget))
  }
  bend.normalize()
  solvedJoint
    .copy(root)
    .addScaledVector(toTarget, upperLength * cosine)
    .addScaledVector(bend, upperLength * Math.sqrt(1 - cosine * cosine))
  aimBone(limb.upper, from.subVectors(joint, root), to.subVectors(solvedJoint, root), weight)
  limb.upper.updateWorldMatrix(false, true)
  limb.lower.getWorldPosition(joint)
  limb.end.getWorldPosition(tip)
  reachedTip.copy(root).addScaledVector(toTarget, reach)
  aimBone(limb.lower, from.subVectors(tip, joint), to.subVectors(reachedTip, joint), weight)
  limb.lower.updateWorldMatrix(false, true)
}

export function aimBone(bone: Object3D, current: Vector3, wanted: Vector3, weight: number) {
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

export function boneNamed(model: Object3D, name: string) {
  const bone = model.getObjectByName(name)
  if (!bone) throw new Error(`The Player Model has no "${name}" bone; export it again`)
  return bone
}

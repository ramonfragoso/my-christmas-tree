import { type AnimationClip, LinearInterpolant, type Object3D, Quaternion, Vector3 } from "three"

export type ClipMoment = { clip: AnimationClip; time: number }

type BonePose = { position?: Vector3; quaternion?: Quaternion }

type BoneOffset = {
  bone: Object3D
  lowerBody: boolean
  axis: Vector3
  angle: number
  shift: Vector3
}

type BoneTarget = { bone: Object3D; position?: Vector3; quaternion?: Quaternion }

const LOWER_BODY = /Hips|Leg|Foot|Toe/

const ARM_CHAIN = /Shoulder|Arm|Hand/

const TORSO = /Spine|Neck|Head/

const POSITION = "position"

const QUATERNION = "quaternion"

const NO_TURN = 1e-5

const NO_SHIFT = 1e-7

const HALF = 0.5

const turn = new Quaternion()

const between = new Quaternion()

const axis = new Vector3()

export class PoseLayer {
  private readonly offsets: BoneOffset[] = []
  private readonly arms: BoneTarget[] = []
  private readonly torso: BoneTarget[] = []

  constructor(model: Object3D, posed: ClipMoment, reference: ClipMoment) {
    const rested = bonePosesAt(reference)
    for (const [name, pose] of bonePosesAt(posed)) {
      const bone = model.getObjectByName(name)
      const rest = rested.get(name)
      if (!bone || !rest) continue
      if (ARM_CHAIN.test(name)) {
        this.arms.push({ bone, ...pose })
        continue
      }
      if (TORSO.test(name)) this.torso.push({ bone, quaternion: pose.quaternion })
      const offset = offsetBetween(bone, rest, pose)
      if (offset) this.offsets.push(offset)
    }
  }

  apply(upperBodyWeight: number, lowerBodyWeight: number) {
    for (const { bone, lowerBody, axis, angle, shift } of this.offsets) {
      const weight = lowerBody ? lowerBodyWeight : upperBodyWeight
      if (weight === 0) continue
      bone.quaternion.multiply(turn.setFromAxisAngle(axis, angle * weight))
      bone.position.addScaledVector(shift, weight)
    }
  }

  settleTorso(weight: number) {
    if (weight === 0) return
    for (const { bone, quaternion } of this.torso) {
      if (quaternion) turnToward(bone, quaternion, weight)
    }
  }

  holdArms(weight: number) {
    if (weight === 0) return
    for (const { bone, position, quaternion } of this.arms) {
      if (quaternion) turnToward(bone, quaternion, weight)
      if (position) bone.position.lerp(position, weight)
    }
  }
}

function turnToward(bone: Object3D, target: Quaternion, weight: number) {
  between.copy(bone.quaternion).invert().multiply(target)
  if (between.w < 0) between.set(-between.x, -between.y, -between.z, -between.w)
  const halfAngle = Math.acos(Math.min(between.w, 1))
  if (halfAngle < NO_TURN) return
  axis.set(between.x, between.y, between.z).divideScalar(Math.sin(halfAngle))
  bone.quaternion.multiply(turn.setFromAxisAngle(axis, (halfAngle / HALF) * weight))
}

export function poseBonesAt(model: Object3D, moment: ClipMoment) {
  for (const [name, pose] of bonePosesAt(moment)) {
    const bone = model.getObjectByName(name)
    if (!bone) continue
    if (pose.position) bone.position.copy(pose.position)
    if (pose.quaternion) bone.quaternion.copy(pose.quaternion)
  }
}

function bonePosesAt({ clip, time }: ClipMoment) {
  const poses = new Map<string, BonePose>()
  for (const track of clip.tracks) {
    const split = track.name.lastIndexOf(".")
    const property = track.name.slice(split + 1)
    if (property !== POSITION && property !== QUATERNION) continue
    const name = track.name.slice(0, split)
    const pose = poses.get(name) ?? {}
    const sampler = new LinearInterpolant(track.times, track.values, track.getValueSize())
    const values = sampler.evaluate(time) as ArrayLike<number>
    if (property === POSITION) pose.position = new Vector3().fromArray(values)
    else pose.quaternion = new Quaternion().fromArray(values).normalize()
    poses.set(name, pose)
  }
  return poses
}

function offsetBetween(bone: Object3D, rest: BonePose, pose: BonePose): BoneOffset | null {
  const shift = new Vector3()
  if (rest.position && pose.position) shift.subVectors(pose.position, rest.position)
  const axis = new Vector3(1, 0, 0)
  let angle = 0
  if (rest.quaternion && pose.quaternion) {
    const between = rest.quaternion.clone().invert().multiply(pose.quaternion)
    if (between.w < 0) between.set(-between.x, -between.y, -between.z, -between.w)
    const halfAngle = Math.acos(Math.min(between.w, 1))
    if (halfAngle > NO_TURN * HALF) {
      axis.set(between.x, between.y, between.z).divideScalar(Math.sin(halfAngle))
      angle = halfAngle / HALF
    }
  }
  if (angle < NO_TURN && shift.lengthSq() < NO_SHIFT) return null
  return {
    bone,
    lowerBody: LOWER_BODY.test(bone.name),
    axis,
    angle,
    shift,
  }
}

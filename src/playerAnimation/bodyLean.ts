import { MathUtils, type Object3D, Vector3 } from "three"
import { easeToward } from "./easing"
import { rotateInModel } from "./modelSpace"

export type LeanTuning = {
  leanPerAcceleration: number
  maxLean: number
  forwardLeanPerAcceleration: number
  maxForwardLean: number
  leanTime: number
  hipsShare: number
  headUpright: number
  airLean: number
}

const FORWARD = new Vector3(0, 0, -1)

const RIGHT = new Vector3(1, 0, 0)

const FULL_TURN = Math.PI * 2

export class BodyLean {
  private roll = 0
  private pitch = 0
  private lastYaw: number | null = null
  private lastSpeed = 0

  constructor(
    private readonly model: Object3D,
    private readonly hips: Object3D,
    private readonly spine: Object3D[],
    private readonly head: Object3D,
  ) {}

  update(groundSpeed: number, airborne: boolean, tuning: LeanTuning, seconds: number) {
    const yaw = this.model.parent?.rotation.y ?? 0
    const moving = seconds > 0 && this.lastYaw !== null
    const turnRate = moving ? wrapAngle(yaw - this.lastYaw!) / seconds : 0
    const speedChange = seconds > 0 ? (groundSpeed - this.lastSpeed) / seconds : 0
    this.lastYaw = yaw
    this.lastSpeed = groundSpeed
    const share = airborne ? tuning.airLean : 1
    const rollTarget = limited(-groundSpeed * turnRate * tuning.leanPerAcceleration, tuning.maxLean)
    const pitchTarget = limited(
      speedChange * tuning.forwardLeanPerAcceleration,
      tuning.maxForwardLean,
    )
    this.roll = easeToward(this.roll, rollTarget * share, tuning.leanTime, seconds)
    this.pitch = easeToward(this.pitch, pitchTarget * share, tuning.leanTime, seconds)
  }

  apply(tuning: LeanTuning) {
    const spineShare = (1 - tuning.hipsShare) / this.spine.length
    this.tilt(this.hips, tuning.hipsShare)
    for (const bone of this.spine) this.tilt(bone, spineShare)
    this.tilt(this.head, -tuning.headUpright)
  }

  private tilt(bone: Object3D, share: number) {
    rotateInModel(bone, this.model, FORWARD, this.roll * share)
    rotateInModel(bone, this.model, RIGHT, -this.pitch * share)
  }
}

function limited(degrees: number, maxDegrees: number) {
  return MathUtils.degToRad(MathUtils.clamp(degrees, -maxDegrees, maxDegrees))
}

function wrapAngle(angle: number) {
  return MathUtils.euclideanModulo(angle + Math.PI, FULL_TURN) - Math.PI
}

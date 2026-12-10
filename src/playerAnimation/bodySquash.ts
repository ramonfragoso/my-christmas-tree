import { Matrix3, Matrix4, type Object3D, Quaternion, Vector3 } from "three"
import { rotationInModel } from "./modelSpace"

const IMPACT_ATTACK_SECONDS = 0.03

const SETTLED_AFTER_DECAYS = 6

const FULL_TURN = Math.PI * 2

const AXES = [0, 1, 2]

const headTurn = new Quaternion()

const headRotation = new Matrix4()

const headAxes = new Matrix3()

const headCounter = new Vector3()

const fromFeet = new Vector3()

const fromPivot = new Vector3()

const whole = new Vector3()

export type SwingTuning = { amount: number; frequency: number; decay: number }

export class DecayingSwing {
  private elapsed = Infinity
  private strength = 0

  start(strength: number) {
    this.strength = strength
    this.elapsed = 0
  }

  stop() {
    this.elapsed = Infinity
  }

  advance(seconds: number, tuning: SwingTuning) {
    this.elapsed += seconds
    if (this.elapsed > tuning.decay * SETTLED_AFTER_DECAYS) return 0
    const attack = Math.min(this.elapsed / IMPACT_ATTACK_SECONDS, 1)
    const settling = Math.exp(-this.elapsed / tuning.decay)
    const swing = Math.cos(FULL_TURN * tuning.frequency * this.elapsed)
    return tuning.amount * this.strength * attack * settling * swing
  }
}

export class BodySquash {
  constructor(
    private readonly model: Object3D,
    private readonly head: Object3D,
  ) {}

  apply(squashFromFeet: number, squashFromPivot: number, pivotInModel: Vector3) {
    if (squashFromFeet === 0 && squashFromPivot === 0) return
    scaleFor(squashFromFeet, fromFeet)
    scaleFor(squashFromPivot, fromPivot)
    whole.copy(fromFeet).multiply(fromPivot)
    this.model.scale.copy(whole)
    this.model.position.x += fromFeet.x * (1 - fromPivot.x) * pivotInModel.x
    this.model.position.y += fromFeet.y * (1 - fromPivot.y) * pivotInModel.y
    this.model.position.z += fromFeet.z * (1 - fromPivot.z) * pivotInModel.z
    this.keepHeadSize()
  }

  private keepHeadSize() {
    rotationInModel(this.head, this.model, headTurn)
    const axes = headAxes.setFromMatrix4(headRotation.makeRotationFromQuaternion(headTurn)).elements
    const scales = whole.toArray()
    const [x, y, z] = AXES.map((column) =>
      AXES.reduce((sum, row) => sum + axes[column * 3 + row] ** 2 / scales[row], 0),
    )
    this.head.scale.multiply(headCounter.set(x, y, z))
  }
}

function scaleFor(squash: number, target: Vector3) {
  const height = 1 - squash
  const width = 1 / Math.sqrt(height)
  return target.set(width, height, width)
}

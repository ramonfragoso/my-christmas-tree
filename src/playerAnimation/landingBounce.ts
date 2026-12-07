import { Matrix3, Matrix4, type Object3D, Quaternion, Vector3 } from "three"
import { rotationInModel } from "./modelSpace"

export type BounceTuning = {
  bounceAmount: number
  bounceFrequency: number
  bounceDecay: number
  bounceFullSpeed: number
  bounceMinSpeed: number
}

const IMPACT_ATTACK_SECONDS = 0.03

const SETTLED_AFTER_DECAYS = 6

const FULL_TURN = Math.PI * 2

const AXES = [0, 1, 2]

const headTurn = new Quaternion()

const headRotation = new Matrix4()

const headAxes = new Matrix3()

const headCounter = new Vector3()

export class LandingBounce {
  private elapsed = Infinity
  private strength = 0
  private readonly squashed = new Vector3(1, 1, 1)

  constructor(
    private readonly model: Object3D,
    private readonly head: Object3D,
  ) {}

  land(fallingSpeed: number, tuning: BounceTuning) {
    if (fallingSpeed < tuning.bounceMinSpeed) return
    this.strength = Math.min(fallingSpeed / tuning.bounceFullSpeed, 1)
    this.elapsed = 0
  }

  update(seconds: number, tuning: BounceTuning) {
    this.elapsed += seconds
    const squash = this.squashAt(this.elapsed, tuning)
    const height = 1 - squash
    const width = 1 / Math.sqrt(height)
    this.squashed.set(width, height, width)
    this.model.scale.copy(this.squashed)
    if (squash !== 0) this.keepHeadSize()
  }

  private squashAt(time: number, tuning: BounceTuning) {
    if (time > tuning.bounceDecay * SETTLED_AFTER_DECAYS) return 0
    const attack = Math.min(time / IMPACT_ATTACK_SECONDS, 1)
    const settling = Math.exp(-time / tuning.bounceDecay)
    const swing = Math.cos(FULL_TURN * tuning.bounceFrequency * time)
    return tuning.bounceAmount * this.strength * attack * settling * swing
  }

  private keepHeadSize() {
    rotationInModel(this.head, this.model, headTurn)
    const axes = headAxes.setFromMatrix4(headRotation.makeRotationFromQuaternion(headTurn)).elements
    const scales = this.squashed.toArray()
    const [x, y, z] = AXES.map((column) =>
      AXES.reduce((sum, row) => sum + axes[column * 3 + row] ** 2 / scales[row], 0),
    )
    this.head.scale.multiply(headCounter.set(x, y, z))
  }
}

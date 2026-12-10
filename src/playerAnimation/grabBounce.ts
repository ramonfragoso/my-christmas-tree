import { MathUtils } from "three"
import { DecayingSwing } from "./bodySquash"

export type GrabBounceTuning = {
  grabBounceAmount: number
  grabBounceBase: number
  grabBounceFullSpeed: number
  grabBounceFrequency: number
  grabBounceDecay: number
}

export class GrabBounce {
  private readonly swing = new DecayingSwing()

  grab(fallingSpeed: number, tuning: GrabBounceTuning) {
    const fromSpeed = Math.min(fallingSpeed / tuning.grabBounceFullSpeed, 1)
    this.swing.start(MathUtils.lerp(tuning.grabBounceBase, 1, fromSpeed))
  }

  release() {
    this.swing.stop()
  }

  squashAfter(seconds: number, tuning: GrabBounceTuning) {
    return -this.swing.advance(seconds, {
      amount: tuning.grabBounceAmount,
      frequency: tuning.grabBounceFrequency,
      decay: tuning.grabBounceDecay,
    })
  }
}

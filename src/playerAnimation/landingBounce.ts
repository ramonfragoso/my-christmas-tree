import { DecayingSwing } from "./bodySquash"

export type BounceTuning = {
  bounceAmount: number
  bounceFrequency: number
  bounceDecay: number
  bounceFullSpeed: number
  bounceMinSpeed: number
}

export class LandingBounce {
  private readonly swing = new DecayingSwing()

  land(fallingSpeed: number, tuning: BounceTuning) {
    if (fallingSpeed < tuning.bounceMinSpeed) return
    this.swing.start(Math.min(fallingSpeed / tuning.bounceFullSpeed, 1))
  }

  squashAfter(seconds: number, tuning: BounceTuning) {
    return this.swing.advance(seconds, {
      amount: tuning.bounceAmount,
      frequency: tuning.bounceFrequency,
      decay: tuning.bounceDecay,
    })
  }
}

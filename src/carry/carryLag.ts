export type CarryLagTuning = { lagFrequency: number; lagBounciness: number }

const LONGEST_STEP = 1 / 120

const MOVED_ELSEWHERE = 1.5

const FULL_TURN = Math.PI * 2

export class CarryLag {
  private height = 0
  private speed = 0
  private spotHeight = 0
  private spotSpeed = 0
  private following = false

  rest() {
    this.following = false
  }

  follow(spotHeight: number, seconds: number, tuning: CarryLagTuning) {
    const jumped = Math.abs(spotHeight - this.height) > MOVED_ELSEWHERE
    if (!this.following || jumped || seconds <= 0) return this.startAt(spotHeight)
    const from = this.spotHeight
    this.spotSpeed = (spotHeight - from) / seconds
    const steps = Math.ceil(seconds / LONGEST_STEP)
    const step = seconds / steps
    const pull = (FULL_TURN * tuning.lagFrequency) ** 2
    const drag = 2 * (1 - tuning.lagBounciness) * FULL_TURN * tuning.lagFrequency
    for (let index = 1; index <= steps; index++) {
      const spot = from + this.spotSpeed * step * index
      this.speed += (pull * (spot - this.height) + drag * (this.spotSpeed - this.speed)) * step
      this.height += this.speed * step
    }
    this.spotHeight = spotHeight
    return this.height
  }

  stopAt(height: number) {
    const rising = height > this.height
    this.speed = rising
      ? Math.max(this.speed, this.spotSpeed)
      : Math.min(this.speed, this.spotSpeed)
    this.height = height
    return height
  }

  private startAt(spotHeight: number) {
    this.following = true
    this.height = spotHeight
    this.spotHeight = spotHeight
    this.speed = 0
    this.spotSpeed = 0
    return spotHeight
  }
}

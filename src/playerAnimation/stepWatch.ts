import { type Object3D, Vector3 } from "three"
import { stepped } from "@/player/playerMoments"
import { STEP_MARKS } from "./clips"
import { boneNamed } from "./twoBoneSolve"

const LONGEST_GROUND_GAP = 0.08

const SECONDS_WITHIN_A_LANDING = 0.12

const foot = new Vector3()

export type RunMoment = {
  from: number
  to: number
  running: boolean
  grounded: boolean
  speed: number
}

export class StepWatch {
  private readonly marks: { time: number; foot: Object3D }[]
  private airborneFor = 0
  private sinceLanding = 0

  constructor(model: Object3D) {
    this.marks = STEP_MARKS.map(({ time, foot }) => ({ time, foot: boneNamed(model, foot) }))
  }

  follow({ from, to, running, grounded, speed }: RunMoment, seconds: number) {
    if (this.airborneFor > LONGEST_GROUND_GAP) this.sinceLanding = 0
    this.airborneFor = grounded ? 0 : this.airborneFor + seconds
    this.sinceLanding += seconds
    if (!running || this.airborneFor > LONGEST_GROUND_GAP) return
    if (this.sinceLanding <= SECONDS_WITHIN_A_LANDING) return
    for (const mark of this.marks) {
      if (!passes(from, to, mark.time)) continue
      stepped.emit({ foot: mark.foot.getWorldPosition(foot), speed })
    }
  }
}

function passes(from: number, to: number, mark: number) {
  if (to >= from) return from < mark && mark <= to
  return mark > from || mark <= to
}

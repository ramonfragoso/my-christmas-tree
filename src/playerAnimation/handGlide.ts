import { Vector3 } from "three"
import type { HandTargets } from "./armSolver"
import { easeToward } from "./easing"

const ANOTHER_LEDGE = 0.25

const ARMS_AT_REST = 0.02

const ARRIVED = 0

export class HandGlide {
  readonly targets: HandTargets = [new Vector3(), new Vector3()]
  private readonly aimedAt: HandTargets = [new Vector3(), new Vector3()]
  private readonly behind: HandTargets = [new Vector3(), new Vector3()]

  follow(wanted: HandTargets, reachWeight: number, glideTime: number, seconds: number) {
    const share = easeToward(1, ARRIVED, glideTime, seconds)
    wanted.forEach((target, index) => {
      const behind = this.behind[index]
      const aimedAt = this.aimedAt[index]
      if (reachWeight < ARMS_AT_REST) behind.set(0, 0, 0)
      else if (aimedAt.distanceTo(target) > ANOTHER_LEDGE) behind.add(aimedAt).sub(target)
      aimedAt.copy(target)
      this.targets[index].copy(target).add(behind.multiplyScalar(share))
    })
  }
}

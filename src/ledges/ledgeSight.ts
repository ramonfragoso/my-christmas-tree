import { Vector3 } from "three"

export type Hold = {
  top: number
  center: Vector3
  outward: Vector3
  handSpacing: number
}

export const ledgeSight = {
  seen: false,
  top: 0,
  center: new Vector3(),
  outward: new Vector3(),
  handSpacing: 0,
}

export function seeLedge(hold: Hold) {
  ledgeSight.seen = true
  ledgeSight.top = hold.top
  ledgeSight.center.copy(hold.center)
  ledgeSight.outward.copy(hold.outward)
  ledgeSight.handSpacing = hold.handSpacing
}

export function loseLedge() {
  ledgeSight.seen = false
}

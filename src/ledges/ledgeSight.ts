import { Vector3 } from "three"
import { ledgeFound } from "./ledgeProbe"

export const ledgeSight = {
  seen: false,
  top: 0,
  wallPoint: new Vector3(),
  outward: new Vector3(),
}

export function seeLedge(feetHeight: number) {
  ledgeSight.seen = true
  ledgeSight.top = feetHeight + ledgeFound.height
  ledgeSight.wallPoint.copy(ledgeFound.wallPoint)
  ledgeSight.outward.copy(ledgeFound.wallNormal)
}

export function loseLedge() {
  ledgeSight.seen = false
}

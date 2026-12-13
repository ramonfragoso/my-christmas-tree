import { Vector3 } from "three"

const NOTHING_HELD = 0

export const carriedPlunger = {
  gripRadius: NOTHING_HELD,
  shown: false,
  cupCenter: new Vector3(),
  letGoPoint: new Vector3(),
  facing: new Vector3(0, 0, -1),
}

export function startCarrying(gripRadius: number) {
  carriedPlunger.gripRadius = gripRadius
  carriedPlunger.shown = false
}

export function stopCarrying() {
  carriedPlunger.gripRadius = NOTHING_HELD
  carriedPlunger.shown = false
}

export function isCarrying() {
  return carriedPlunger.gripRadius > NOTHING_HELD
}

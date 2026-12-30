import type { Vector3 } from "three"

const TIP_BEFORE_MEASURED = 43.5

export const starSpot = {
  x: 0,
  z: 0,
  spikeTip: TIP_BEFORE_MEASURED,
  spikeRadius: 0,
  height: TIP_BEFORE_MEASURED,
}

export function placeStarHolder(tip: Vector3, radius: number) {
  starSpot.x = tip.x
  starSpot.z = tip.z
  starSpot.spikeTip = tip.y
  starSpot.spikeRadius = radius
}

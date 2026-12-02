import { Vector3 } from "three"
import type { OrbPlacement } from "./orbPlacing"

export const PREVIEW_SPACING = 2

export const PLACING_SPACING = 1.5

const otherCenter = new Vector3()

export function orbCenter(target: Vector3, point: Vector3, normal: Vector3, size: number) {
  return target.copy(point).addScaledVector(normal, size)
}

export function crowds(
  center: Vector3,
  placed: readonly OrbPlacement[],
  size: number,
  spacing: number,
) {
  const closest = size * spacing
  return placed.some(
    (orb) => orbCenter(otherCenter, orb.point, orb.normal, size).distanceTo(center) < closest,
  )
}

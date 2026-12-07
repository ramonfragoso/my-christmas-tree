import type { Vector3Tuple } from "three"
import type { FloorSlab } from "./floorGrid"

export const ROOM_HEIGHT = 9

const BOUNDARY_THICKNESS = 1

export type BoundaryBox = { center: Vector3Tuple; halfSize: Vector3Tuple }

export function roomBoundaries({ center, halfSize }: FloorSlab): BoundaryBox[] {
  const [centerX, slabY, centerZ] = center
  const [halfX, halfY, halfZ] = halfSize
  const floorTop = slabY + halfY
  const half = BOUNDARY_THICKNESS / 2
  const wallCenterY = floorTop + ROOM_HEIGHT / 2
  const wallHalfHeight = ROOM_HEIGHT / 2
  const reachX = halfX + BOUNDARY_THICKNESS
  const reachZ = halfZ + BOUNDARY_THICKNESS
  return [
    {
      center: [centerX - halfX - half, wallCenterY, centerZ],
      halfSize: [half, wallHalfHeight, reachZ],
    },
    {
      center: [centerX + halfX + half, wallCenterY, centerZ],
      halfSize: [half, wallHalfHeight, reachZ],
    },
    {
      center: [centerX, wallCenterY, centerZ - halfZ - half],
      halfSize: [reachX, wallHalfHeight, half],
    },
    {
      center: [centerX, wallCenterY, centerZ + halfZ + half],
      halfSize: [reachX, wallHalfHeight, half],
    },
    // { center: [centerX, floorTop + ROOM_HEIGHT + half, centerZ], halfSize: [reachX, half, reachZ] },
  ]
}

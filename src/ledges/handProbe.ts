import { Vector3 } from "three"
import { aimRay, type PhysicsWorld } from "@/world/sceneQueries"
import type { LedgeRays } from "./ledgeProbe"
import { ledgeSight } from "./ledgeSight"

export type HandSpot = { edge: Vector3; outward: Vector3 }

export type Ledge = { top: number; center: Vector3; outward: Vector3 }

export type HandSpacing = { handSpacing: number; minHandSpacing: number }

export type HandPlacement = { handOutFromWall: number; handAboveLedge: number }

export const LEFT_HAND = -1

export const RIGHT_HAND = 1

const WALL_RAY_BACK = 0.25

const WALL_RAY_DEPTH = 0.3

const BELOW_TOP = 0.08

const ONTO_TOP = 0.04

const ABOVE_TOP = 0.2

const UNDER_TOP = 0.2

const FLAT_ENOUGH = 0.7

const UPRIGHT_ENOUGH = 0.3

const FACING_ENOUGH = 0.4

const SOLID = true

const UP = new Vector3(0, 1, 0)

const DOWN = new Vector3(0, -1, 0)

const along = new Vector3()

const inward = new Vector3()

const from = new Vector3()

export function createHandSpot(): HandSpot {
  return { edge: new Vector3(), outward: new Vector3() }
}

export function probeHand(world: PhysicsWorld, rays: LedgeRays, side: number, spot: HandSpot) {
  const sideways = (ledgeSight.handSpacing / 2) * side
  if (findEdge(world, rays, ledgeSight, sideways, spot)) return
  spot.outward.copy(ledgeSight.outward)
  spot.edge.copy(ledgeSight.center).addScaledVector(along, sideways).y = ledgeSight.top
}

export function findEdge(
  world: PhysicsWorld,
  rays: LedgeRays,
  ledge: Ledge,
  sideways: number,
  spot: HandSpot,
) {
  along.crossVectors(UP, ledge.outward).normalize()
  inward.copy(ledge.outward).negate()
  from
    .copy(ledge.center)
    .addScaledVector(along, sideways)
    .addScaledVector(ledge.outward, WALL_RAY_BACK).y = ledge.top - BELOW_TOP
  const wall = world.castRayAndGetNormal(
    aimRay(rays.wall, from, inward),
    WALL_RAY_BACK + WALL_RAY_DEPTH,
    SOLID,
    rays.filter,
    rays.groups,
    undefined,
    undefined,
    rays.scenery,
  )
  if (!wall || startsInside(wall) || Math.abs(wall.normal.y) >= UPRIGHT_ENOUGH) return false
  spot.outward.set(wall.normal.x, 0, wall.normal.z).normalize()
  if (spot.outward.dot(ledge.outward) < FACING_ENOUGH) return false
  spot.edge.copy(from).addScaledVector(inward, wall.timeOfImpact)

  from.copy(spot.edge).addScaledVector(spot.outward, -ONTO_TOP).y = ledge.top + ABOVE_TOP
  const top = world.castRayAndGetNormal(
    aimRay(rays.down, from, DOWN),
    ABOVE_TOP + UNDER_TOP,
    SOLID,
    rays.filter,
    rays.groups,
    undefined,
    undefined,
    rays.scenery,
  )
  if (!top || startsInside(top) || top.normal.y <= FLAT_ENOUGH) return false
  spot.edge.y = from.y - top.timeOfImpact
  return true
}

function startsInside(hit: { timeOfImpact: number }) {
  return hit.timeOfImpact === 0
}

export function wristOver(spot: HandSpot, placement: HandPlacement, wrist: Vector3) {
  wrist.copy(spot.edge).addScaledVector(spot.outward, placement.handOutFromWall).y +=
    placement.handAboveLedge
  return wrist
}

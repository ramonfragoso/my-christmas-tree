import { MathUtils, Quaternion, Vector3 } from "three"
import type { Piece, Spawn } from "@/courses/course"
import { cylinderRadius } from "@/courses/pieceShapes"
import { PLAYER_HEIGHT } from "@/player/playerSpot"
import { type CourseItem, isProp } from "./courseItems"
import { boxOfItem, type ItemBox, turnOf } from "./itemBoxes"

export type AimRay = { origin: Vector3; direction: Vector3 }

export type RayHit = { distance: number; normal: Vector3 }

type Plane = { normal: Vector3; offset: number }

const SPAWN_RADIUS = 0.45

const PARALLEL = 1e-9

const UP = new Vector3(0, 1, 0)

const localOrigin = new Vector3()

const localDirection = new Vector3()

const undoTurn = new Quaternion()

const point = new Vector3()

export function rayHitOfItem(item: CourseItem, ray: AimRay): RayHit | null {
  if (isProp(item) || item.shape === "box") return rayHitOfBox(boxOfItem(item), ray)
  const center = new Vector3().fromArray(item.position)
  const turn = turnOf(item.rotation)
  toLocal(ray, center, turn)
  const hit = item.shape === "ramp" ? rampHit(item) : cylinderHit(item)
  if (hit) hit.normal.applyQuaternion(turn)
  return hit
}

export function rayHitOfSpawn(spawn: Spawn, ray: AimRay): RayHit | null {
  return rayHitOfBox(spawnBox(spawn), ray)
}

export function spawnBox({ position, yaw }: Spawn): ItemBox {
  return {
    center: new Vector3().fromArray(position).addScaledVector(UP, PLAYER_HEIGHT / 2),
    half: new Vector3(SPAWN_RADIUS, PLAYER_HEIGHT / 2, SPAWN_RADIUS),
    turn: new Quaternion().setFromAxisAngle(UP, MathUtils.degToRad(yaw)),
  }
}

function rayHitOfBox({ center, half, turn }: ItemBox, ray: AimRay): RayHit | null {
  toLocal(ray, center, turn)
  const hit = convexHit(boxPlanes(half))
  if (hit) hit.normal.applyQuaternion(turn)
  return hit
}

function toLocal(ray: AimRay, center: Vector3, turn: Quaternion) {
  undoTurn.copy(turn).invert()
  localOrigin.copy(ray.origin).sub(center).applyQuaternion(undoTurn)
  localDirection.copy(ray.direction).applyQuaternion(undoTurn)
}

function boxPlanes(half: Vector3): Plane[] {
  return [0, 1, 2].flatMap((axis) =>
    [-1, 1].map((sign) => ({
      normal: new Vector3().setComponent(axis, sign),
      offset: half.getComponent(axis),
    })),
  )
}

function rampHit({ size: [width, height, depth] }: Piece) {
  const slope = new Vector3(0, depth, height).normalize()
  return convexHit([
    { normal: new Vector3(-1, 0, 0), offset: width / 2 },
    { normal: new Vector3(1, 0, 0), offset: width / 2 },
    { normal: new Vector3(0, -1, 0), offset: height / 2 },
    { normal: new Vector3(0, 0, -1), offset: depth / 2 },
    { normal: slope, offset: 0 },
  ])
}

function convexHit(planes: readonly Plane[]): RayHit | null {
  let enter = -Infinity
  let exit = Infinity
  let entered: Plane | null = null
  for (const plane of planes) {
    const facing = plane.normal.dot(localDirection)
    const room = plane.offset - plane.normal.dot(localOrigin)
    if (Math.abs(facing) < PARALLEL) {
      if (room < 0) return null
      continue
    }
    const time = room / facing
    if (facing < 0 && time > enter) {
      enter = time
      entered = plane
    } else if (facing > 0) {
      exit = Math.min(exit, time)
    }
  }
  if (!entered || enter > exit || enter < 0) return null
  return { distance: enter, normal: entered.normal.clone() }
}

function cylinderHit(piece: Piece): RayHit | null {
  const radius = cylinderRadius(piece.size)
  const halfHeight = piece.size[1] / 2
  const side = sideHit(radius, halfHeight)
  const cap = capHit(radius, halfHeight)
  if (side && cap) return side.distance < cap.distance ? side : cap
  return side ?? cap
}

function sideHit(radius: number, halfHeight: number): RayHit | null {
  const { x: ox, z: oz } = localOrigin
  const { x: dx, z: dz } = localDirection
  const a = dx * dx + dz * dz
  if (a < PARALLEL) return null
  const b = 2 * (ox * dx + oz * dz)
  const c = ox * ox + oz * oz - radius * radius
  const reach = b * b - 4 * a * c
  if (reach < 0) return null
  const distance = (-b - Math.sqrt(reach)) / (2 * a)
  if (distance < 0) return null
  point.copy(localOrigin).addScaledVector(localDirection, distance)
  if (Math.abs(point.y) > halfHeight) return null
  return { distance, normal: new Vector3(point.x, 0, point.z).normalize() }
}

function capHit(radius: number, halfHeight: number): RayHit | null {
  if (Math.abs(localDirection.y) < PARALLEL) return null
  const sign = localOrigin.y > 0 ? 1 : -1
  const distance = (sign * halfHeight - localOrigin.y) / localDirection.y
  if (distance < 0) return null
  point.copy(localOrigin).addScaledVector(localDirection, distance)
  if (point.x * point.x + point.z * point.z > radius * radius) return null
  return { distance, normal: new Vector3(0, sign, 0) }
}

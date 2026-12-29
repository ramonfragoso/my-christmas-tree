import type { RapierCollider } from "@react-three/rapier"
import { type Camera, Vector3 } from "three"
import type { Course } from "@/courses/course"
import { isPieceCollider } from "@/courses/CourseColliders"
import { valueStore } from "@/events/valueStore"
import {
  aimRay,
  isPropCollider,
  isSolidToCamera,
  type PhysicsWorld,
  type Rapier,
  type SceneRay,
} from "@/world/sceneQueries"
import { itemsOf } from "./courseItems"
import { type AimRay, type RayHit, rayHitOfItem, rayHitOfSpawn } from "./rayHits"

export type Aimed = number | "spawn"

export type AimHit = {
  point: Vector3
  normal: Vector3
  distance: number
  aimed: Aimed | null
}

export type AimSkip = { items: ReadonlySet<number>; spawn: boolean }

type Candidate = { hit: RayHit | null; aimed: Aimed | null }

export type SceneQuery = {
  world: PhysicsWorld
  rapier: Rapier
  ray: SceneRay
  reach: number
}

const SOLID = true

const NOTHING_SKIPPED: AimSkip = { items: new Set(), spawn: false }

const aimedStore = valueStore<Aimed | null>(null)

export const useAimed = aimedStore.use

export const setAimed = aimedStore.set

export const crosshairRay: AimRay = { origin: new Vector3(), direction: new Vector3() }

export function aimFromCamera(camera: Camera) {
  camera.getWorldPosition(crosshairRay.origin)
  camera.getWorldDirection(crosshairRay.direction)
  return crosshairRay
}

export function aimAtScene(
  ray: AimRay,
  course: Course,
  query: SceneQuery,
  skip: AimSkip = NOTHING_SKIPPED,
): AimHit | null {
  const candidates: Candidate[] = itemsOf(course).map((item, index) => ({
    hit: skip.items.has(index) ? null : rayHitOfItem(item, ray),
    aimed: index,
  }))
  candidates.push({ hit: skip.spawn ? null : rayHitOfSpawn(course.spawn, ray), aimed: "spawn" })
  const nearest = candidates.reduce<Candidate | null>(nearerOf, null)
  const scenery = sceneryHit(ray, query, nearest?.hit?.distance ?? query.reach)
  const best = scenery ? { hit: scenery, aimed: null } : nearest
  if (!best?.hit || best.hit.distance > query.reach) return null
  const { hit, aimed } = best
  if (hit.normal.dot(ray.direction) > 0) hit.normal.negate()
  return {
    point: ray.origin.clone().addScaledVector(ray.direction, hit.distance),
    normal: hit.normal,
    distance: hit.distance,
    aimed,
  }
}

function nearerOf(nearest: Candidate | null, candidate: Candidate) {
  if (!candidate.hit) return nearest
  if (!nearest?.hit || candidate.hit.distance < nearest.hit.distance) return candidate
  return nearest
}

function sceneryHit(ray: AimRay, { world, rapier, ray: sceneRay }: SceneQuery, reach: number) {
  const hit = world.castRayAndGetNormal(
    aimRay(sceneRay, ray.origin, ray.direction),
    reach,
    SOLID,
    rapier.QueryFilterFlags.EXCLUDE_SENSORS,
    undefined,
    undefined,
    undefined,
    isEditorScenery,
  )
  if (!hit) return null
  return {
    distance: hit.timeOfImpact,
    normal: new Vector3(hit.normal.x, hit.normal.y, hit.normal.z),
  }
}

function isEditorScenery(collider: RapierCollider) {
  return isSolidToCamera(collider) && !isPropCollider(collider) && !isPieceCollider(collider)
}

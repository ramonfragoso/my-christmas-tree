import type { RapierCollider, RapierContext } from "@react-three/rapier"

export type Rapier = RapierContext["rapier"]

export type PhysicsWorld = RapierContext["world"]

export type SceneRay = InstanceType<Rapier["Ray"]>

const EVERY_GROUP = 0xffff

const LEVEL_GROUP = 1 << 1

const PLUNGER_GROUP = 1 << 2

const CAMERA_WALL_GROUP = 1 << 3

const PROP_GROUP = 1 << 4

const TOPPLING_GROUP = 1 << 5

const POLE_GROUP = 1 << 6

const MEMBERSHIPS_SHIFT = 16

export const LEVEL_GROUPS = groupsOf(LEVEL_GROUP, EVERY_GROUP)

export const PLUNGER_GROUPS = groupsOf(PLUNGER_GROUP, EVERY_GROUP)

export const CAMERA_WALL_GROUPS = groupsOf(CAMERA_WALL_GROUP, EVERY_GROUP)

export const PROP_GROUPS = groupsOf(PROP_GROUP, EVERY_GROUP)

export const TOPPLING_GROUPS = groupsOf(TOPPLING_GROUP, EVERY_GROUP)

export const POLE_GROUPS = groupsOf(POLE_GROUP, EVERY_GROUP)

export type SceneryTest = (collider: RapierCollider) => boolean

export function isPropCollider(collider: RapierCollider) {
  return belongsTo(collider, PROP_GROUP) || belongsTo(collider, POLE_GROUP)
}

export function isPlungerCollider(collider: RapierCollider) {
  return belongsTo(collider, PLUNGER_GROUP)
}

export function isPlayerScenery(collider: RapierCollider) {
  return collider.parent()?.isFixed() === true || isPropCollider(collider)
}

export function playerScenery(rapier: Rapier) {
  return rapier.QueryFilterFlags.EXCLUDE_SENSORS
}

export const LEDGE_SCENERY = groupsOf(EVERY_GROUP, EVERY_GROUP & ~(LEVEL_GROUP | POLE_GROUP))

export function isLevelCollider(collider: RapierCollider | null) {
  return collider !== null && belongsTo(collider, LEVEL_GROUP)
}

export function isCameraWall(collider: RapierCollider) {
  return belongsTo(collider, CAMERA_WALL_GROUP)
}

export function isSolidToCamera(collider: RapierCollider) {
  return (
    !collider.isSensor() && !belongsTo(collider, PLUNGER_GROUP) && !belongsTo(collider, POLE_GROUP)
  )
}

function belongsTo(collider: RapierCollider, group: number) {
  return collider.collisionGroups() >>> MEMBERSHIPS_SHIFT === group
}

function groupsOf(memberships: number, filter: number) {
  return ((memberships << MEMBERSHIPS_SHIFT) | filter) >>> 0
}

export function createSceneRay(rapier: Rapier): SceneRay {
  return new rapier.Ray({ x: 0, y: 0, z: 0 }, { x: 0, y: -1, z: 0 })
}

export function aimRay(
  ray: SceneRay,
  from: { x: number; y: number; z: number },
  direction: { x: number; y: number; z: number },
) {
  ray.origin.x = from.x
  ray.origin.y = from.y
  ray.origin.z = from.z
  ray.dir.x = direction.x
  ray.dir.y = direction.y
  ray.dir.z = direction.z
  return ray
}

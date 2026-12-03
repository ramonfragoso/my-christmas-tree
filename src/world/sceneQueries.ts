import type { RapierContext } from "@react-three/rapier"

export type Rapier = RapierContext["rapier"]

export type PhysicsWorld = RapierContext["world"]

export type SceneRay = InstanceType<Rapier["Ray"]>

export function solidScenery(rapier: Rapier) {
  return rapier.QueryFilterFlags.ONLY_FIXED | rapier.QueryFilterFlags.EXCLUDE_SENSORS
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

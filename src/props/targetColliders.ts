import type { RapierCollider } from "@react-three/rapier"

export type TargetColliderRole = "face" | "stand"

const roles = new WeakMap<RapierCollider, TargetColliderRole>()

export function markTargetCollider(role: TargetColliderRole) {
  return (collider: RapierCollider | null) => {
    if (collider) roles.set(collider, role)
  }
}

export function targetRoleOf(collider: RapierCollider) {
  return roles.get(collider)
}

import type { RapierRigidBody } from "@react-three/rapier"

const tethered = new Set<number>()

export function markTethered(body: RapierRigidBody) {
  tethered.add(body.handle)
}

export function forgetTethered(body: RapierRigidBody) {
  tethered.delete(body.handle)
}

export function isTethered(body: RapierRigidBody) {
  return tethered.has(body.handle)
}

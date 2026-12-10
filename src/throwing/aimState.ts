import type { RapierRigidBody } from "@react-three/rapier"
import { Vector3 } from "three"
import { valueStore } from "@/events/valueStore"

export const aimState = {
  aiming: false,
  blend: 0,
  charge: 0,
  zoom: 0,
}

export const throwPlan = {
  active: false,
  origin: new Vector3(),
  velocity: new Vector3(),
  body: null as RapierRigidBody | null,
}

export const pendingThrow = {
  snapping: false,
  letGo: false,
  charge: 0,
}

export const aimingStore = valueStore(false)

export const chargeStore = valueStore<number | null>(null)

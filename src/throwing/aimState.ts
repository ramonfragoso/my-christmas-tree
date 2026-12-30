import type { RapierRigidBody } from "@react-three/rapier"
import { Vector3 } from "three"
import { eventChannel } from "@/events/eventChannel"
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
  boxHalf: null as Vector3 | null,
}

export const pendingThrow = {
  snapping: false,
  letGo: false,
  charge: 0,
}

export const chargeStarted = eventChannel<{ secondsToFull: number }>()

export const chargeEnded = eventChannel<void>()

export const throwStarted = eventChannel<{ charge: number }>()

export const aimingStore = valueStore(false)

export const crosshairStore = valueStore(false)

export const chargeStore = valueStore<number | null>(null)

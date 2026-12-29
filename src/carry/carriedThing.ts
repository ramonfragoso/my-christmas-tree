import type { RapierRigidBody } from "@react-three/rapier"
import { Vector3 } from "three"
import { eventChannel } from "@/events/eventChannel"
import { playerSpawn } from "@/player/playerSpawn"
import { playerSpot } from "@/player/playerSpot"

const ABOUT_TO_FALL_PAST = 1

export type CarriedThing = {
  body: () => RapierRigidBody | null
  launch: (from: Vector3, velocity: Vector3) => void
  boxHalf: Vector3 | null
}

export const carried = { thing: null as CarriedThing | null }

export const grabbedThing = eventChannel<void>()

export const firmFooting = new Vector3()

export function holdThing(thing: CarriedThing) {
  carried.thing = thing
  grabbedThing.emit()
}

export function dropThing() {
  carried.thing = null
}

export function followFirmFooting() {
  if (playerSpot.grounded) firmFooting.copy(playerSpot.feet)
}

export function fallingPastLimit() {
  return playerSpot.feet.y < ABOUT_TO_FALL_PAST - playerSpawn.fallLimit
}

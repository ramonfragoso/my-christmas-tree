import { Vector3 } from "three"
import { GRAVITY } from "@/world/physicsSettings"

export type Flight = {
  from: Vector3
  velocity: Vector3
  seconds: number
}

const FALL = GRAVITY[1]

const HALF = 0.5

export function createFlight(): Flight {
  return {
    from: new Vector3(),
    velocity: new Vector3(),
    seconds: 0,
  }
}

export function pointOnArc({ from, velocity }: Flight, seconds: number, target: Vector3) {
  return target
    .copy(from)
    .addScaledVector(velocity, seconds)
    .setY(from.y + velocity.y * seconds + HALF * FALL * seconds * seconds)
}

export function velocityOnArc({ velocity }: Flight, seconds: number, target: Vector3) {
  return target.copy(velocity).setY(velocity.y + FALL * seconds)
}

import type { RapierRigidBody } from "@react-three/rapier"
import type { Vector3 } from "three"
import { carriedBall } from "@/carry/carriedBall"
import { PLAYER_HEIGHT, playerSpot } from "@/player/playerSpot"
import { PHYSICS_TIME_STEP } from "@/world/physicsSettings"

export const NOT_HELD = -1

const CARRY_LIFT = 0.6

const WAKE_UP = true

const NORMAL_GRAVITY = 1

const NO_GRAVITY = 0

const NO_SPIN = { x: 0, y: 0, z: 0 }

export function carryPoint(target: Vector3, radius: number) {
  target.copy(playerSpot.feet)
  target.y += PLAYER_HEIGHT + radius * CARRY_LIFT
  return target
}

export function shownOrCarryPoint(target: Vector3, radius: number) {
  return carriedBall.shown ? target.copy(carriedBall.center) : carryPoint(target, radius)
}

export function grabBody(body: RapierRigidBody | null) {
  if (!body) return
  body.collider(0).setSensor(true)
  body.setGravityScale(NO_GRAVITY, WAKE_UP)
}

export function releaseBody(body: RapierRigidBody | null) {
  if (!body) return
  body.collider(0).setSensor(false)
  body.setGravityScale(NORMAL_GRAVITY, WAKE_UP)
}

export function carryBody(body: RapierRigidBody | null, radius: number, scratch: Vector3) {
  if (!body) return
  shownOrCarryPoint(scratch, radius).addScaledVector(playerSpot.velocity, PHYSICS_TIME_STEP)
  body.setTranslation(scratch, WAKE_UP)
  body.setLinvel(playerSpot.velocity, WAKE_UP)
  body.setAngvel(NO_SPIN, WAKE_UP)
}

import type { RapierRigidBody, RapierContext } from "@react-three/rapier"
import { type Quaternion, Vector3 } from "three"
import { carriedPlunger } from "@/carry/carriedPlunger"
import { PLAYER_HEIGHT, playerSpot } from "@/player/playerSpot"
import { CUP_OUT, plungerShape } from "./plungerShape"

type Rapier = RapierContext["rapier"]

const CARRY_LIFT = 0.6

const WAKE_UP = true

const NO_SPIN = { x: 0, y: 0, z: 0 }

const facing = new Vector3()

export function carryPoint(target: Vector3) {
  target.copy(playerSpot.feet)
  target.y += PLAYER_HEIGHT + plungerShape.gripRadius * CARRY_LIFT
  return target
}

export function shownOrCarryPoint(target: Vector3) {
  return carriedPlunger.shown ? target.copy(carriedPlunger.cupCenter) : carryPoint(target)
}

export function cupTurnedToward(direction: Vector3, target: Quaternion) {
  return target.setFromUnitVectors(CUP_OUT, facing.copy(direction).normalize())
}

export function setPlungerSensor(body: RapierRigidBody, sensor: boolean) {
  for (let index = 0; index < body.numColliders(); index++) body.collider(index).setSensor(sensor)
}

export function holdPlunger(rapier: Rapier, body: RapierRigidBody | null) {
  if (!body) return
  setPlungerSensor(body, true)
  body.setBodyType(rapier.RigidBodyType.KinematicPositionBased, WAKE_UP)
}

export function letPlungerLoose(rapier: Rapier, body: RapierRigidBody | null) {
  if (!body) return
  setPlungerSensor(body, false)
  body.setBodyType(rapier.RigidBodyType.Dynamic, WAKE_UP)
  body.setAngvel(NO_SPIN, WAKE_UP)
}

export function carryPlunger(body: RapierRigidBody | null, at: Vector3, turn: Quaternion) {
  if (!body) return
  body.setNextKinematicTranslation(at)
  body.setNextKinematicRotation(turn)
}
